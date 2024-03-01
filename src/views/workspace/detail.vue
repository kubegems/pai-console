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
  <v-container fluid>
    <BaseRegionHeader />
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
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

    <v-row class="mt-0">
      <v-col class="pt-0" cols="2">
        <BaseInfo :set="workspace" />
      </v-col>
      <v-col class="pt-0" cols="10">
        <v-card flat>
          <v-card-text class="pa-0">
            <v-tabs v-model="tab" class="rounded-t pa-3" height="30">
              <v-tab v-for="item in tabItems" :key="item.tab">
                {{ item.text }}
              </v-tab>
            </v-tabs>
          </v-card-text>
        </v-card>

        <component :is="tabItems[tab].value" class="mt-3" kind="dataset" :set="workspace" />
      </v-col>
    </v-row>

    <WorkspaceForm ref="workspaceForm" @refresh="getWorkspaceDetail" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Workspace } from '../../api/workspace';
  import BaseInfo from '../components/SetDetail/BaseInfo.vue';
  import FileManager from '../components/SetDetail/FileManager/index.vue';
  import ResourceInfo from '../components/SetDetail/ResourceInfo.vue';
  import Setting from '../components/SetDetail/Setting.vue';
  // import PythonSetting from './components/PythonSetting/index.vue';
  import WorkspaceForm from './components/WorkspaceForm.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const routeParams = useParams();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();

  const tabMap = {
    info: 0,
    // python: 1,
    file: 1,
    setting: 2,
  };
  const tab = ref(tabMap[query.value.tab] || 0);
  const tabItems = [
    { text: i18nLocal.t('tab.base_info'), value: ResourceInfo, tab: 'info' },
    // { text: i18nLocal.t('tab.python'), value: PythonSetting, tab: 'python' },
    { text: i18nLocal.t('tab.file_manager'), value: FileManager, tab: 'file' },
    { text: i18nLocal.t('tab.setting'), value: Setting, tab: 'setting' },
  ];
  watch(
    () => tab.value,
    () => {
      router.push({
        params: { ...routeParams.value },
        query: {
          ...query.value,
          tab: tabItems[tab.value].tab,
        },
      });
    },
  );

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

  onMounted(async () => {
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

  const workspaceForm = ref(void 0);
  const editWorkspace = (): void => {
    workspaceForm.value.init(workspace.value);
    workspaceForm.value.open();
  };
</script>
