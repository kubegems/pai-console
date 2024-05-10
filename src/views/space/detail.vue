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
  <v-container fluid>
    <BaseRegionHeader />
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn class="mr-2" color="primary" text @click="getWorkspaceDetail">
            <v-icon small>mdi-refresh</v-icon>
            {{ i18n.t('operate.refresh') }}
          </v-btn>
          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" small text @click="editWorkspace">
                    {{ i18n.t('operate.edit') }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" small text @click="removeWorkspace">
                    {{ i18n.t('operate.delete') }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <v-card outlined>
      <v-card-text class="pa-0">
        <v-tabs :key="k" v-model="tab" class="rounded-t pa-3" height="30" @change="tabChanged">
          <v-tab v-for="item in tabItems" :key="item.tab">
            {{ item.text }}
          </v-tab>
        </v-tabs>
      </v-card-text>
    </v-card>

    <component
      :is="tabItems[tab].value"
      v-if="inited || tabItems[tab].tab === 'info' || tabItems[tab].tab === 'setting' || tabItems[tab].tab === 'task'"
      kind="workspace"
      :set="workspace"
      @refresh="getWorkspaceDetail"
    />
    <v-card v-else class="mt-3 inited" outlined>
      <div class="kubegems__full-center text-body-1 font-weight-regular d-flex">
        <div class="orange white--text status__tip">
          {{ commonI18nLocal.t('tip.initing') }}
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
        </div>
      </div>
    </v-card>

    <SpaceForm ref="workspaceForm" @refresh="getWorkspaceDetail" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { computed, onMounted, reactive, ref, watch } from 'vue';

  import { Workspace } from '../../api/workspace';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import { useI18n as commonI18n } from '../components/i18n';
  import ClientList from '../components/SetDetail/ClientList/index.vue';
  import DataTransfer from '../components/SetDetail/DataTransfer.vue';
  import FileManager from '../components/SetDetail/FileManager/index.vue';
  import ResourceInfo from '../components/SetDetail/ResourceInfo.vue';
  import Setting from '../components/SetDetail/Setting.vue';
  import Task from '../components/SetDetail/Task/index.vue';
  import PythonSetting from './components/PythonSetting/index.vue';
  import SpaceForm from './components/SpaceForm/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const routeParams = useParams();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();
  const commonI18nLocal = commonI18n();

  const tabMap = {
    info: 0,
    file: 1,
    client: 2,
    python: 3,
    transfer: 4,
    setting: 5,
    task: 6,
  };
  const tab = ref(tabMap[query.value.tab] || 0);
  const tabItems = computed(() => {
    let item = [
      { text: i18nLocal.t('tab.base_info'), value: ResourceInfo, tab: 'info' },
      { text: i18nLocal.t('tab.file_manager'), value: FileManager, tab: 'file' },
      { text: i18nLocal.t('tab.client'), value: ClientList, tab: 'client' },
    ];
    if (workspace.value.creator === store.state.User.Username) {
      item = item.concat([
        { text: i18nLocal.t('tab.python'), value: PythonSetting, tab: 'python' },
        { text: i18nLocal.t('tab.transfer'), value: DataTransfer, tab: 'transfer' },
        { text: i18nLocal.t('tab.setting'), value: Setting, tab: 'setting' },
        { text: i18nLocal.t('tab.task'), value: Task, tab: 'task' },
      ] as any);
    }

    return item;
  });
  watch(
    () => tab.value,
    () => {
      router.push({
        params: { ...routeParams.value },
        query: {
          ...query.value,
          tab: tabItems.value[tab.value]?.tab,
          dir: void 0,
        },
      });
    },
  );

  const k = ref(randomString(6));
  const tabChanged = () => {
    if (store.state.InUpload) {
      if (window.confirm(commonI18nLocal.t('tip.refresh_tip').toString())) {
        store.commit('SET_IN_UPLOAD', false);
      } else {
        tab.value = 1;
        k.value = randomString(6);
      }
    }
  };

  const state = reactive({
    noprocessing: false,
  });

  const workspace = ref<Workspace>(new Workspace());
  const getWorkspaceDetail = async () => {
    workspace.value = await new Workspace({
      name: routeParams.value.name,
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getWorkspace({ noprocessing: state.noprocessing });
  };

  const inited = computed(() => {
    const _default = workspace.value.downloaders.find((d) => {
      return (
        (d.kind === 'Default' || d.name.startsWith(`${workspace.value.name}-init-python-env`)) &&
        d?.phase !== 'Succeeded'
      );
    });
    return !Boolean(_default);
  });

  onMounted(async () => {
    if (!usePreCheck() || !useQueueCheck()) return;
    getWorkspaceDetail();
  });

  const removeWorkspace = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.workspace')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.workspace')])} ${workspace.value.name}`,
        type: 'delete',
        name: workspace.value.name,
      },
      param: {},
      doFunc: async () => {
        if (workspace.value.name.length > 0) {
          await new Workspace(workspace.value).getWorkspaceDetail();
          router.push({ name: 'pai-workspace' });
        }
      },
    });
  };

  const workspaceForm = ref<any>(void 0);
  const editWorkspace = (): void => {
    workspaceForm.value.init(workspace.value);
    workspaceForm.value.open();
  };
</script>

<style lang="scss" scoped>
  .inited {
    height: calc(100vh - 100px);
  }
</style>
