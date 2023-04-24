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
  <v-data-table
    class="px-4 pt-4 rounded table"
    dense
    :footer-props="{
      'items-per-page-options': [3, 5],
      'items-per-page-text': i18nLocal.t('tip.per_page'),
    }"
    :headers="headers"
    item-key="name"
    :items="desserts"
    :items-per-page="5"
    :no-data-text="i18n.t('data.no_data')"
    :no-results-text="i18n.t('data.no_data')"
    show-select
    @item-selected="selected"
  >
    <template #top>
      <v-row class="mb-1">
        <v-col v-for="(item, index) in selectedList" :key="index" class="py-1" cols="4">
          <v-hover #default="{ hover }">
            <v-card class="kubegems__pointer model model__pos" :elevation="hover ? 2 : 0" flat>
              <v-list-item three-line>
                <v-list-item-content>
                  <v-list-item-title class="text-body-2 kubegems__pointer">
                    <v-icon color="primary">mdi-expansion-card</v-icon>
                    {{ item.name }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <span class="text-body-2"> {{ i18nLocal.t(`tip.${item.value}_desc`) }} </span>
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              <template>
                <v-flex class="model__watermark-bg" />
                <v-flex class="model__watermark font-weight-medium"> {{ i18nLocal.t('tip.selected') }} </v-flex>
              </template>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>

      <v-text-field class="mb-3 pt-1" hide-details :label="i18nLocal.t('tip.search')" />
    </template>
  </v-data-table>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { ref } from 'vue';

  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const desserts = [
    {
      name: 'Frozen Yogurt',
      calories: 159,
      fat: 6.0,
      carbs: 24,
      protein: 4.0,
      iron: 1,
      id: 1,
    },
    {
      name: 'Ice cream sandwich',
      calories: 237,
      fat: 9.0,
      carbs: 37,
      protein: 4.3,
      iron: 1,
      id: 2,
    },
    {
      name: 'Eclair',
      calories: 262,
      fat: 16.0,
      carbs: 23,
      protein: 6.0,
      iron: 7,
      id: 3,
    },
    {
      name: 'Eclaidddddr',
      calories: 262,
      fat: 16.0,
      carbs: 23,
      protein: 6.0,
      iron: 7,
      id: 4,
    },
  ];

  const headers = [
    {
      text: 'Dessert (100g serving)',
      align: 'start',
      sortable: false,
      value: 'name',
    },
    { text: 'Calories', value: 'calories' },
    { text: 'Fat (g)', value: 'fat' },
    { text: 'Carbs (g)', value: 'carbs' },
    { text: 'Protein (g)', value: 'protein' },
    { text: 'Iron (%)', value: 'iron' },
  ];

  const selectedList = ref([]);
  const selected = (params: { item: any; value: boolean }): void => {
    const index = selectedList.value.findIndex((s) => {
      return s.id === params.item.id;
    });
    if (params.value) {
      if (index === -1) selectedList.value.push(params.item);
    } else {
      if (index > -1) selectedList.value.splice(index, 1);
    }
  };
</script>

<style lang="scss" scoped>
  .table {
    border: 2px solid var(--primary-color);
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 30px;
  }

  .model {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 80px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 6px;
      right: 0;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }
</style>
