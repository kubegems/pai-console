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
        class="mx-4 pb-4"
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
              item.usage.phase === 'Ready'
                ? config.theme.THEME_COLOR.success
                : item.usage.phase === 'Unknown'
                ? config.theme.THEME_COLOR_EXTEND.grey
                : config.theme.THEME_COLOR_EXTEND.error
            };`"
          >
            <span class="white--text text-h5" />
          </v-avatar>
          {{ item.usage.phase }}
        </template>
        <template #item.cpu="{ item }">
          <BaseCollapseChips
            :chips="item.resources.cpu ? [`${item.resources.cpu.productName} × ${item.resources.cpu.total}`] : []"
            icon="mdi-label-variant"
            single-line
          />
        </template>
        <template #item.gpu="{ item }">
          <BaseCollapseChips
            :chips="
              item.resources['nvidia.com/gpu']
                ? [`${item.resources['nvidia.com/gpu'].productName} × ${item.resources['nvidia.com/gpu'].total}`]
                : []
            "
            icon="mdi-expansion-card"
            single-line
          />
        </template>
        <template #item.gpuUsed="{ item }">
          <template v-if="item.resources['nvidia.com/gpu']">
            {{ item.resources['nvidia.com/gpu'].used }}
            / {{ item.resources['nvidia.com/gpu'].total }}
            <v-progress-linear
              class="rounded font-weight-medium"
              :color="getColor(getGpuUsedPercentage(item))"
              height="15"
              :value="getGpuUsedPercentage(item)"
            >
              <span class="white--text"> {{ getGpuUsedPercentage(item) }}% </span>
            </v-progress-linear>
          </template>
          <template v-else> - </template>
        </template>
        <template #item.cpuUsed="{ item }">
          {{ item.cpu }}
          / {{ item.resources.cpu ? item.resources.cpu.total : '-' }}
          <v-progress-linear
            class="rounded font-weight-medium"
            :color="getColor(item.cpuPercentage)"
            height="15"
            :value="item.cpuPercentage"
          >
            <span class="white--text"> {{ item.cpuPercentage }}% </span>
          </v-progress-linear>
        </template>
        <template #item.memoryUsed="{ item }">
          {{ item.memory }}
          Gi / {{ sizeOfStorage(item.resources.memory ? item.resources.memory.total : '-').toFixed(1) }}
          Gi
          <v-progress-linear
            class="rounded font-weight-medium"
            :color="getColor(item.memoryPercentage)"
            height="15"
            :value="item.memoryPercentage"
          >
            <span class="white--text"> {{ item.memoryPercentage }}% </span>
          </v-progress-linear>
        </template>
        <template #item.load="{ item }">
          <v-sheet :class="`text-subtitle-2 ${getLoadColor(item)} rounded text-center py-2 kubegems__text px-2`">
            {{ item.load ? item.load : 0 }}
          </v-sheet>
        </template>
        <template #item.cuda="{ item }">
          {{ item.usage.nvidiaCudaVersion }}
        </template>
        <template #item.driver="{ item }">
          {{ item.usage.nvidiaDriverVersion }}
        </template>
        <template #item.name="{ item }">
          <v-icon v-if="item.labels && item.labels['pai.kubegems.io/node-role'] === 'compute'" color="primary" small>
            mdi-alpha-w-circle
          </v-icon>
          <v-icon
            v-else-if="item.labels && item.labels['pai.kubegems.io/node-role'] === 'controller'"
            color="primary"
            small
          >
            mdi-alpha-c-circle
          </v-icon>
          {{ item.name }}
        </template>
        <template #item.action="{ item, index }">
          <v-flex :id="`r-cluster${index}`" />
          <v-menu :attach="`#r-cluster${index}`" left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" small text @click="showNodeMonitor(item)">
                    {{ i18nLocal.t('tip.node_monitor') }}
                  </v-btn>
                </v-flex>
                <v-flex v-if="item.labels && item.labels['pai.kubegems.io/node-role'] === 'compute'">
                  <v-btn color="error" small text @click="labelNoCompute(item)">
                    {{ i18nLocal.t('operate.label_no_compute') }}
                  </v-btn>
                </v-flex>
                <v-flex v-else>
                  <v-btn color="primary" small text @click="labelCompute(item)">
                    {{ i18nLocal.t('operate.label_compute') }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </template>
      </v-data-table>
    </v-card>

    <NodeMonitor ref="monitor" :cluster="region" />
  </v-container>
</template>

<script lang="ts" setup>
  import { Node } from '@kubegems/api/typed/node';
  import { Vector } from '@kubegems/api/typed/prometheus';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import {
    NODE_ALL_CPU_USAGE_PROMQL,
    NODE_ALL_MEMORY_USAGE_PROMQL,
    NODE_LOAD_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import { sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { onMounted, reactive, ref } from 'vue';

  import { NodeSummary, Region } from '../../api/region';
  import config from '../../config.json';
  import NodeMonitor from './components/NodeMonitor.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: i18nLocal.t('table.driver'), value: 'driver', align: 'start' },
    { text: i18nLocal.t('table.cuda'), value: 'cuda', align: 'start' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.load'), value: 'load', align: 'start' },
    { text: i18nLocal.t('table.gpuUsed'), value: 'gpuUsed', align: 'start', width: 145 },
    { text: i18nLocal.t('table.cpuUsed'), value: 'cpuUsed', align: 'start', width: 145 },
    { text: i18nLocal.t('table.memoryUsed'), value: 'memoryUsed', align: 'start', width: 160 },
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
    nodeCPUUsage();
    nodeMemoryUsage();
    nodeLoad5();
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

  const getColor = (percentage: number): string => {
    return percentage ? (percentage < 60 ? 'primary' : percentage < 80 ? 'warning' : 'red darken-1') : 'primary';
  };

  const query = useQuery();
  const customFilter = (): void => {
    if (query.value.search) {
      pagination.items = itemsCopy.value.filter((item) => {
        return item.name && item.name.toLocaleLowerCase().indexOf(query.value.search.toLocaleLowerCase()) > -1;
      });
    } else {
      pagination.items = itemsCopy.value;
    }
  };

  const nodeCPUUsage = async (): Promise<void> => {
    const data = await new Vector().getVector(region.value.clusterName, {
      query: NODE_ALL_CPU_USAGE_PROMQL,
      noprocessing: true,
    });
    data.forEach((d) => {
      const index = pagination.items.findIndex((node) => {
        return d.metric.node === node.name;
      });
      if (index > -1) {
        const item = pagination.items[index];
        item.cpu = item.resources.cpu?.total
          ? ((parseFloat(d?.value[1].toString()) * parseInt(item.resources.cpu?.total)) / 100).toFixed(1)
          : '-';
        item.cpuPercentage = item.resources.cpu?.total ? parseFloat(d?.value[1].toString()).toFixed(1) : 0;
        pagination.items[index] = item;
      }
    });
    pagination.items = pagination.items.slice();
  };

  const nodeMemoryUsage = async (): Promise<void> => {
    const data = await new Vector().getVector(region.value.clusterName, {
      query: NODE_ALL_MEMORY_USAGE_PROMQL,
      noprocessing: true,
    });
    data.forEach((d) => {
      const index = pagination.items.findIndex((node) => {
        return d.metric.node === node.name;
      });
      if (index > -1) {
        const item = pagination.items[index];
        item.memory = item.resources.memory?.total
          ? (
              (parseFloat(d?.value[1].toString()) * sizeOfStorage(item.resources.memory?.total, 'Ki')) /
              1024 /
              1024 /
              100
            ).toFixed(1)
          : '-';
        item.memoryPercentage = item.resources.memory?.total ? parseFloat(d?.value[1].toString()).toFixed(1) : 0;
        pagination.items[index] = item;
      }
    });
    pagination.items = pagination.items.slice();
  };

  const getLoadColor = (item: NodeSummary): string => {
    const cpu = parseFloat(item.resources.cpu?.total || '0');
    if (item.load > cpu) {
      return 'red lighten-3';
    }
    return 'green lighten-4';
  };
  const getGpuUsedPercentage = (item: NodeSummary): number => {
    return (parseInt(item.resources['nvidia.com/gpu'].used) / parseInt(item.resources['nvidia.com/gpu'].total)) * 100;
  };
  const nodeLoad5 = async (): Promise<void> => {
    const data = await new Vector().getVector(region.value.clusterName, {
      query: NODE_LOAD_PROMQL,
      noprocessing: true,
    });
    data.forEach((d) => {
      const index = pagination.items.findIndex((node) => {
        return d.metric.node === node.name;
      });
      if (index > -1) {
        const item = pagination.items[index];
        item.load = parseFloat(d?.value[1].toString()).toFixed(1);
        pagination.items[index] = item;
      }
    });
    pagination.items = pagination.items.slice();
  };

  onMounted(() => {
    getRegion();
  });

  const monitor = ref(null);
  const showNodeMonitor = (item: NodeSummary): void => {
    monitor.value.init(item);
    monitor.value.open();
  };

  const labelCompute = (item: NodeSummary) => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.label_compute'),
      content: {
        text: i18nLocal.t('operate.label_compute_c', [item.name]),
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          const data = await new Node({ metadata: { name: param.item.name } }).getNode(region.value.clusterName);
          param.item.labels['pai.kubegems.io/node-role'] = 'compute';
          data.metadata.labels = param.item.labels;
          await new Node(data).metaNode(region.value.clusterName);
          getRegion();
        }
      },
    });
  };

  const labelNoCompute = (item: NodeSummary) => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.label_no_compute'),
      content: {
        text: i18nLocal.t('operate.label_no_compute_c', [item.name]),
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          const data = await new Node({ metadata: { name: param.item.name } }).getNode(region.value.clusterName);
          delete param.item.labels['pai.kubegems.io/node-role'];
          data.metadata.labels = param.item.labels;
          await new Node(data).metaNode(region.value.clusterName);
          getRegion();
        }
      },
    });
  };
</script>
