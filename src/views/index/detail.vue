<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
-->
<template>
  <v-container fluid>
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn class="primary--text" small text @click="returnManagePage">
            <v-icon left small>mdi-reply</v-icon>
            {{ i18n.t('operate.return') }}
          </v-btn>
        </v-flex>
      </template>
    </BaseBreadcrumb>
    <v-row class="mt-0">
      <v-col class="pt-0" cols="2">
        <BaseResourceInfo :item="registry" />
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

        <component
          :is="tabItems[tab].value"
          :ref="tabItems[tab].value"
          class="mt-3"
          :item="registry"
          :kind="tabItems[tab].tab"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useRouter } from '@kubegems/extension/proxy';
  import { useParams } from '@kubegems/extension/router';
  import { onMounted, ref } from 'vue';

  import { AIRegistry } from '../../api/model';
  import BaseResourceInfo from './components/BaseResourceInfo.vue';
  import SetList from './components/SetList/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const router = useRouter();
  const routeParams = useParams();
  const i18n = useGlobalI18n();

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tab.modelset'), value: SetList, tab: 'models' },
    { text: i18nLocal.t('tab.dataset'), value: SetList, tab: 'datasets' },
  ];

  const registry = ref<AIRegistry>(undefined);
  const getModelRegistryDetail = async (): Promise<void> => {
    registry.value = await new AIRegistry({ name: routeParams.value.name }).getRegistryByAdmin();
  };

  onMounted(() => {
    getModelRegistryDetail();
  });

  const returnManagePage = (): void => {
    router.push({
      name: 'admin-pai-management-index',
      params: {
        ...routeParams.value,
      },
    });
  };
</script>
