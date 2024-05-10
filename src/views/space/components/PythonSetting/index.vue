<!--
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
  <v-card class="pa-4 mt-3" outlined>
    <v-card-title class="py-2 px-0">
      <div class="d-flex px-6">
        <v-icon size="48">mdi-language-python</v-icon>
        <div class="text-h6 text-h5 ml-2 text-h6 py_title">Python</div>
        <div class="text-h6 text-body-1 ml-5 text-h6 py_title">
          {{ i18nLocal.t('tip.python_version') }} {{ obj.config.version }}
        </div>
        <div v-if="obj.name && obj.phase !== 'Succeeded'" class="py_title d-flex ml-2 text-body-1 warning--text">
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
          <div>{{ i18nLocal.t('tip.initing') }}</div>
        </div>
      </div>

      <v-spacer />
      <v-btn
        v-if="!obj.name || obj.phase === 'Succeeded'"
        class="mr-2"
        color="primary"
        small
        text
        @click.stop="initPython"
      >
        {{ i18nLocal.t('tip.init_python') }}
      </v-btn>
    </v-card-title>

    <div class="px-6 pt-6">
      <div>Requirements</div>
      <v-row>
        <v-col cols="6">
          <v-data-table
            disable-sort
            :headers="headers"
            hide-default-footer
            item-key="name"
            :items="requiresItems"
            :items-per-page="100"
            :no-data-text="i18n.t('data.no_data')"
            page.sync="1"
          />
        </v-col>
      </v-row>
    </div>

    <InitEnv ref="initEnv" :set="set" @refresh="refresh" />
  </v-card>
</template>

<script lang="ts" setup>
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { ref, watch } from 'vue';

  import { AsyncTask } from '../../../../api/task';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import InitEnv from './InitEnv.vue';

  const props = withDefaults(
    defineProps<{
      set: Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const store = useStore();
  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const headers = [
    { text: 'library', value: 'name', align: 'start' },
    { text: 'version', value: 'version', align: 'start' },
  ];

  const requiresItems = ref<any[]>([]);
  const convertRequire = (requires: string) => {
    try {
      if (!requires) return;
      const packages = requires.split(new RegExp(';|\n', 'g'));
      packages?.forEach((pkg) => {
        const [name, version] = pkg.split(new RegExp('==|>=', 'g'));
        if (name) requiresItems.value.push({ name: name, version: version || 'latest' });
      });
    } catch (error) {
      console.error(error);
    }
  };

  const obj = ref<AsyncTask>(new AsyncTask());
  const getAsyncTask = async () => {
    const data = await new AsyncTask(obj.value).getTaskList({
      page: 1,
      size: 100,
      'storageset-kinds': 'workspace',
    });
    obj.value =
      convertResponse2List<AsyncTask>(data).find(
        (d) =>
          (d.kind === 'PythonEnv' && d.name.startsWith(`${props.set.name}-init-python-env`)) ||
          (d.kind === 'Clone' && d.name.startsWith(`${props.set.name}-clone`)),
      ) || new AsyncTask({ region: store.getters.Region().RegionName, tenant: props.set.tenant });
    convertRequire(obj.value.config.requires || '');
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

  const initEnv = ref<any>(void 0);
  const initPython = () => {
    initEnv.value.open();
  };

  const emit = defineEmits(['refresh']);
  const refresh = () => {
    getAsyncTask();
    emit('refresh');
  };
</script>

<style lang="scss" scoped>
  .py_title {
    line-height: 48px;
  }
</style>
