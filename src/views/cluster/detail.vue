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
        <BaseFilter1
          :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }"
          :filters="filters"
          :reload="false"
          @filter="customFilter"
        />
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
      >
        <template #item.status="{ item }">
          <v-avatar
            class="mr-2"
            size="10"
            :style="`background-color: ${
              item.usage.phase.values.join(',') === 'Ready'
                ? config.theme.THEME_COLOR.success
                : item.usage.phase.values.join(',') === 'Unknown'
                ? config.theme.THEME_COLOR_EXTEND.grey
                : config.theme.THEME_COLOR_EXTEND.error
            };`"
          >
            <span class="white--text text-h5" />
          </v-avatar>
          {{ item.usage.phase.values.join(',') }}
        </template>
        <template #item.cpu="{ item }">
          <BaseCollapseChips
            :chips="item.resources.cpu ? [item.resources.cpu.productName] : []"
            icon="mdi-label-variant"
            single-line
          />
        </template>
        <template #item.memory="{ item }">
          {{
            item.resources.memory
              ? beautifyStorageUnit(parseFloat(item.resources.memory.total.replaceAll('Ki', '')) * 1024, 1)
              : '-'
          }}
        </template>
        <template #item.gpu="{ item }">
          <BaseCollapseChips
            :chips="item.resources['nvidia.com/gpu'] ? [item.resources['nvidia.com/gpu'].productName] : []"
            icon="mdi-expansion-card"
            single-line
          />
        </template>
        <template #item.cpuAllocate="{ item }">
          <div v-if="item.resources.cpu">
            {{ item.resources.cpu.used }}
            /
            {{ item.resources.cpu.total }}
            <v-progress-linear
              class="rounded font-weight-medium"
              :color="getColor((item.resources.cpu.used / item.resources.cpu.total) * 100)"
              height="15"
              :value="(item.resources.cpu.used / item.resources.cpu.total) * 100"
            >
              <span class="white--text"> {{ (item.resources.cpu.used / item.resources.cpu.total) * 100 }}% </span>
            </v-progress-linear>
          </div>
        </template>
        <template #item.action="{ item }">
          <v-btn color="primary" icon small @click="showNodeMonitor(item)">
            <v-icon small>mdi-chart-areaspline-variant</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <NodeMonitor ref="monitor" :cluster="region" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { beautifyStorageUnit } from '@kubegems/libs/utils/helpers';
  import { onMounted, reactive, ref } from 'vue';

  import { NodeSummary, Region } from '../../api/region';
  import config from '../../config.json';
  import NodeMonitor from './components/NodeMonitor.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', align: 'start' },
    { text: i18nLocal.t('table.memory'), value: 'memory', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    // { text: i18nLocal.t('table.driver'), value: 'driver', align: 'start' },
    // { text: 'Cuda', value: 'cuda', align: 'start' },
    // { text: i18nLocal.t('table.cpu_allocate'), value: 'cpuAllocate', align: 'start', width: 150 },
    // { text: i18nLocal.t('table.gpuUsed'), value: 'gpuUsed', align: 'start' },
    // { text: i18nLocal.t('table.gpuMemoryUsed'), value: 'gpuMemoryUsed', align: 'start' },
    // { text: i18nLocal.t('table.load'), value: 'load', align: 'start' },
    // { text: i18nLocal.t('table.cpuUsed'), value: 'cpuUsed', align: 'start' },
    // { text: i18nLocal.t('table.memoryUsed'), value: 'memoryUsed', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let pagination: Pagination<NodeSummary> = reactive<Pagination<NodeSummary>>({
    page: 1,
    size: 1000,
    pageCount: 0,
    items: [],
    search: '',
  });

  const routeParams = useParams();
  const region = ref<Region>(void 0);
  const itemsCopy = ref([]);
  const getRegion = async (): Promise<void> => {
    region.value = await new Region({ name: routeParams.value.name }).getRegion();
    pagination.items = region.value.nodes;
    itemsCopy.value = region.value.nodes;
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

  const getColor = (percentage: number): string => {
    return percentage ? (percentage < 60 ? 'primary' : percentage < 80 ? 'warning' : 'red darken-1') : 'primary';
  };

  const query = useQuery();
  const customFilter = () => {
    if (query.value.search) {
      pagination.items = itemsCopy.value.filter((item) => {
        return item.name && item.name.toLocaleLowerCase().indexOf(query.value.search.toLocaleLowerCase()) > -1;
      });
    } else {
      pagination.items = itemsCopy.value;
    }
  };

  onMounted(() => {
    getRegion();
  });

  const monitor = ref(null);
  const showNodeMonitor = (item: NodeSummary): void => {
    monitor.value.init(item);
    monitor.value.open();
  };
</script>
