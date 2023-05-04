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
    <BaseRegionHeader :selectable="false" />
    <BaseBreadcrumb />
    <v-card>
      <v-card-title class="py-4">
        <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />
        <v-spacer />
      </v-card-title>
      <v-data-table
        class="mx-4"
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
        @loaddata="getNodeList"
      />
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { Node } from '@kubegems/api/typed/node';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Region } from '../../api/region';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.type'), value: 'status', align: 'start' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', align: 'start' },
    { text: i18nLocal.t('table.memory'), value: 'memory', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.driver'), value: 'driver', align: 'start' },
    { text: 'Cuda', value: 'cuda', align: 'start' },
    { text: i18nLocal.t('table.allocate'), value: 'allocate', align: 'start' },
    { text: i18nLocal.t('table.gpuUsed'), value: 'gpuUsed', align: 'start' },
    { text: i18nLocal.t('table.gpuMemoryUsed'), value: 'gpuMemoryUsed', align: 'start' },
    { text: i18nLocal.t('table.load'), value: 'load', align: 'start' },
    { text: i18nLocal.t('table.cpuUsed'), value: 'cpuUsed', align: 'start' },
    { text: i18nLocal.t('table.memoryUsed'), value: 'memoryUsed', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let pagination: Pagination<Node> = reactive<Pagination<Node>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const routeParams = useParams();
  const region = ref<Region>(undefined);
  const getRegion = async (): Promise<void> => {
    region.value = await new Region({ name: routeParams.value.name }).getRegion();
  };

  const getNodeList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Node().getNodeList(region.value.name, {
      page: params.page,
      size: params.size,
      search: params.search,
    });
    pagination = Object.assign(pagination, data);
  };

  onMounted(() => {
    getRegion();
  });

  watch(
    () => region,
    async (newValue) => {
      if (!newValue) return;
      getNodeList();
    },
    {
      deep: true,
    },
  );

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

  const query = useQuery();
  watch(
    () => query,
    async (newValue) => {
      if (!newValue) return;
      if (newValue.value.search) {
        pagination.search = newValue.value.search;
      } else {
        pagination.search = '';
      }
      getNodeList();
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
</script>
