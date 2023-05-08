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
  <ClusterGpuInstanceLayout>
    <v-tabs v-model="tab" :height="30">
      <v-tab v-for="item in tabItems" :key="item.tab">
        {{ item.text }}
      </v-tab>
    </v-tabs>

    <v-container class="pa-0" fluid>
      <v-card flat>
        <v-card-title class="px-0">
          <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.spec'), value: 'search' }" :filters="filters" />
          <v-spacer />
          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" text @click="addInstance">
                    <v-icon left>mdi-plus-box</v-icon>
                    {{ i18n.t('operate.create_c', [i18nLocal.t('resource.spec')]) }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-card-title>
        <v-card-text class="px-0">
          <v-data-table
            class="kubegems__table-row-pointer"
            disable-filtering
            disable-sort
            :headers="headers"
            hide-default-footer
            :items="pagination.items"
            :items-per-page="pagination.size"
            :no-data-text="i18n.t('data.no_data')"
            :page.sync="pagination.page"
          />
          <BasePagination
            v-if="pagination.pageCount >= 1"
            v-model="pagination.page"
            :page-count="pagination.pageCount"
            :size="pagination.size"
            @changepage="pageChange"
            @changesize="sizeChange"
            @loaddata="getInstanceList"
          />
        </v-card-text>
      </v-card>

      <AssetForm ref="asset" @refresh="getInstanceList" />
    </v-container>
  </ClusterGpuInstanceLayout>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery, useRouter } from '@kubegems/extension/router';
  import { reactive, ref, watch } from 'vue';

  import { Instance } from '../../api/instance';
  import AssetForm from './components/AssetForm.vue';
  import ClusterGpuInstanceLayout from './components/ClusterGpuInstanceLayout.vue';
  import { useI18n } from './i18n';

  const query = useQuery();
  const router = useRouter();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const tabMap = {};
  const tab = ref<number>(tabMap[query.value.tab] || 0);
  const tabItems = [
    { text: i18nLocal.t('tab.single'), tab: 'single' },
    { text: i18nLocal.t('tab.single_more'), tab: 'singleMore' },
    { text: i18nLocal.t('tab.multi'), tab: 'multi' },
  ];

  watch(
    () => tab,
    (newValue) => {
      router.replace({
        query: {
          ...query.value,
          tab: tabItems[newValue.value].tab,
        },
      });
    },
    {
      deep: true,
    },
  );

  const headers = [
    { text: i18nLocal.t('table.instance'), value: 'instance', align: 'start' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', align: 'start' },
    { text: i18nLocal.t('table.cpu_model'), value: 'cpuModel', align: 'start' },
    { text: i18nLocal.t('table.memory'), value: 'memory', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.gpu_model'), value: 'gpuModel', align: 'start' },
    { text: i18nLocal.t('table.power'), value: 'power', align: 'start' },
    { text: i18nLocal.t('table.price'), value: 'price', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let pagination: Pagination<Instance> = reactive<Pagination<Instance>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getInstanceList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Instance({
      region: query.value.region,
    }).getInstanceList({ page: params.page, size: params.size, search: params.search });
    pagination = Object.assign(pagination, data);
  };

  const filters = [{ text: i18nLocal.t('filter.spec'), value: 'search', items: [] }];

  watch(
    () => query,
    async (newValue) => {
      if (!newValue.value.region && !newValue.value.catalog) return;
      if (newValue.value.search) {
        pagination.search = newValue.value.search;
      } else {
        pagination.search = '';
      }
      getInstanceList();
    },
    {
      immediate: true,
      deep: true,
    },
  );

  const pageChange = (page: number): void => {
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.page = 1;
    pagination.size = size;
  };

  const asset = ref(null);
  const addInstance = (): void => {
    asset.value.open();
  };
</script>
