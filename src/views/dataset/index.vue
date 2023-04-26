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
    <BaseBreadcrumb />

    <v-card>
      <v-card-text class="pa-3">
        <v-tabs v-model="tab" class="rounded-t" height="30">
          <v-tab v-for="item in tabItems" :key="item.tab">
            {{ item.text }}
          </v-tab>
        </v-tabs>
      </v-card-text>
    </v-card>

    <v-row class="mt-3">
      <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
        <v-hover #default="{ hover }">
          <v-card class="mx-auto" :elevation="hover ? 5 : 0" flat height="100%">
            <v-list-item three-line>
              <v-list-item-avatar class="primary--text" size="80" tile>
                <BaseLogo :icon-name="item.Vendor" :width="70" />
              </v-list-item-avatar>
              <v-list-item-content>
                <v-list-item-title class="text-h6 mb-1" />
                <v-list-item-subtitle>
                  <span class="text-body-2"> {{ $t('table.kubernetes_version') }} : </span>
                  {{ item.Version === '' ? '-' : item.Version }}
                </v-list-item-subtitle>
                <v-list-item-subtitle>
                  <span class="text-body-2"> APIServer : </span>
                  {{ item.APIServer === '' ? '-' : item.APIServer }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-card-actions>
              <v-spacer />
            </v-card-actions>
          </v-card>
        </v-hover>
      </v-col>
      <v-col class="pt-0" cols="3">
        <v-card class="kubegems__full-height" flat min-height="168">
          <v-card-text class="pa-0 kubegems__full-height">
            <v-list-item class="kubegems__full-height" three-line>
              <v-list-item-content>
                <v-btn block class="text-h6" color="primary" text @click="createDataset">
                  <v-icon left>mdi-plus-box</v-icon>
                  {{ i18nLocal.t('operate.create_c', [i18nLocal.t('resource.dataset')]) }}
                </v-btn>
              </v-list-item-content>
            </v-list-item>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <DatasetForm ref="dataset" @refresh="getDatasetList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { reactive, ref } from 'vue';

  import { Dataset } from '../../api/dataset';
  import DatasetForm from './components/DatasetForm.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tab.text'), value: '', tab: 'text' },
    { text: i18nLocal.t('tab.img'), value: '', tab: 'img' },
    { text: i18nLocal.t('tab.audio'), value: '', tab: 'audio' },
    { text: i18nLocal.t('tab.video'), value: '', tab: 'video' },
    { text: i18nLocal.t('tab.common'), value: '', tab: 'common' },
  ];

  let pagination: Pagination<Dataset> = reactive<Pagination<Dataset>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getDatasetList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Dataset().getDatasetList({ page: params.page, size: params.size });
    pagination = Object.assign(pagination, data);
  };

  const dataset = ref(null);
  const createDataset = (): void => {
    dataset.value.open();
  };
</script>
