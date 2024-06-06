<!--
 * kubegems-pai
 * Copyright (C) 2023  kubegems.io
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
-->
<template>
  <v-row class="mt-0">
    <v-col cols="3">
      <v-card class="pa-4" height="100%" outlined>
        <div class="text-body-1 text--primary">使用ModelX</div>
        <div class="text-body-1 text--primary">使用Git</div>
      </v-card>
    </v-col>
    <v-col cols="9">
      <v-card class="pa-4" outlined>
        <div v-if="obj.name && !loading">
          <div class="d-flex pa-2 text--primary text-body-1" :style="{ lineHeight: '28px' }">
            {{ i18nLocal.t('tip.terminal') }}
            <v-spacer />
            <v-btn color="primary" small text @click.stop="reloadTerminal">
              {{ i18nLocal.t('operate.reload') }}
            </v-btn>
            <v-btn color="error" small text @click.stop="removeTask">
              {{ i18n.t('operate.close') }}
            </v-btn>
          </div>
          <div>
            <Terminal :key="tKey" ref="terminal" :pod="obj.podName" />
          </div>
        </div>
        <div
          v-else
          class="d-flex justify-center text-body-1 text--primary init"
          :style="{ height: `calc(100vh - 170px - 1px)`, position: 'relative' }"
        >
          <div class="kubegems__full-center d-flex">
            <div class="mr-2"> {{ i18nLocal.t('tip.no_terminal') }} </div>
            <a v-if="!loading" class="font-weight-medium" @click.stop="initTerminal">{{
              i18nLocal.t('tip.init_terminal')
            }}</a>
            <template v-else>
              <div>{{ i18nLocal.t('tip.initing') }}</div>
              <v-icon
                :class="{
                  'mr-1': true,
                  'kubegems__waiting-circle-flashing': true,
                }"
                color="white"
                small
              >
                mdi-loading
              </v-icon>
            </template>
          </div>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import { Pod } from '@kubegems/api/typed/pod';
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { onUnmounted, ref, watch } from 'vue';

  import { Modelset } from '../../../../api/modelset';
  import { AsyncTask } from '../../../../api/task';
  import { PUBLISH_JOB_IMAGE } from '../../../../constants/job';
  import { useI18n } from '../../i18n';
  import Terminal from './Terminal.vue';

  const props = withDefaults(
    defineProps<{
      set: Modelset;
    }>(),
    {
      set: void 0,
    },
  );

  const store = useStore();
  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const obj = ref<AsyncTask>(new AsyncTask());

  const terminal = ref<any>(void 0);
  const getAsyncTask = async () => {
    const data = await new AsyncTask(obj.value).getTaskList({
      page: 1,
      size: 100,
      noprocessing: true,
      'storageset-kinds': 'modelset',
    });
    obj.value =
      convertResponse2List<AsyncTask>(data).find(
        (d) => d.kind === 'ModelPub' && d.name.startsWith(`${props.set.name}-publish`) && d.phase === 'Running',
      ) || new AsyncTask({ region: store.getters.Region().RegionName, tenant: props.set.tenant });
    return false;
  };

  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        obj.value.region = store.getters.Region().RegionName;
        obj.value.tenant = newValue.tenant;
        getAsyncTask();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const podRunning = async (): Promise<boolean> => {
    const pod = await new Pod({ metadata: { name: obj.value.podName, namespace: SERVICE_PAI } }).getPod(
      store.getters.Region().ClusterName,
      {
        noprocessing: true,
      },
    );
    return pod.status.phase === 'Running';
  };

  const getStatus = async () => {
    const running = obj.value.podName ? await podRunning() : await getAsyncTask();
    return running;
  };

  const loading = ref(false);
  const timeInterval = ref<any>(void 0);
  const initTerminal = async (create: boolean = true) => {
    obj.value.kind = 'ModelPub';
    obj.value.name = `${props.set.name}-publish-${randomString(6)}`;
    obj.value.storageSetKind = props.set.kind || 'modelset';
    obj.value.storageSetName = props.set.name;
    obj.value.region = store.getters.Region().RegionName;
    obj.value.tenant = props.set.tenant;
    obj.value.config = {
      image: PUBLISH_JOB_IMAGE,
    };

    if (create) {
      loading.value = true;
      await new AsyncTask(obj.value).addTask();
    } else {
      await getAsyncTask();
      if (obj.value.podName) loading.value = !(await getStatus());
    }
    if (timeInterval.value) clearInterval(timeInterval.value);
    timeInterval.value = setInterval(async () => {
      const running = await getStatus();
      if (running) {
        clearInterval(timeInterval.value);
        loading.value = false;
      }
    }, 5 * 1000);
  };

  onMounted(() => {
    initTerminal(false);
  });

  onUnmounted(() => {
    if (timeInterval.value) {
      clearInterval(timeInterval.value);
    }
  });

  const removeTask = () => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('tip.close_c', [i18nLocal.t('tip.terminal')]),
      content: {
        text: `${i18nLocal.t('tip.close_c', [i18nLocal.t('tip.terminal')])}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        obj.value.region = store.getters.Region().RegionName;
        obj.value.tenant = props.set.tenant;
        await new AsyncTask(obj.value).removeTask();
        getAsyncTask();
      },
    });
  };

  const tKey = ref(randomString(6));
  const reloadTerminal = () => {
    tKey.value = randomString(6);
  };
</script>

<style lang="scss" scoped>
  .init {
    line-height: 36px;
  }
</style>
