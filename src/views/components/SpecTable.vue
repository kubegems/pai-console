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
  <v-data-table
    class="px-4 pt-4 rounded table"
    dense
    disable-sort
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
    :search="search"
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

      <v-text-field v-model="search" class="mb-3 pt-1" hide-details :label="i18nLocal.t('tip.search')" />
    </template>
  </v-data-table>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { ref } from 'vue';

  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const search = ref('');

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
      text: i18nLocal.t('table.instance_spec'),
      align: 'start',
      value: 'name',
    },
    { text: i18nLocal.t('table.cpu'), value: 'calories' },
    { text: i18nLocal.t('table.memory'), value: 'fat' },
    { text: i18nLocal.t('table.cpu_spec'), value: 'calories' },
    { text: i18nLocal.t('table.gpu'), value: 'carbs' },
    { text: i18nLocal.t('table.gpu_spec'), value: 'carbs' },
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
