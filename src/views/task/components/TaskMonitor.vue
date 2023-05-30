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
  <v-card>
    <v-card-title class="py-4">
      <v-flex>
        <v-flex class="float-right">
          <v-sheet class="text-body-2 text--darken-1">
            <BaseDatetimePicker v-model="date" :default-value="30" @change="datetimeChanged" />
          </v-sheet>
        </v-flex>
        <div class="kubegems__clear-float" />
      </v-flex>
    </v-card-title>
    <v-card-text :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`">
      <v-row>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="pod"
            :metrics="cpu"
            :title="i18nLocal.t('tip.pod_cpu')"
            type="cpu"
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="pod"
            :metrics="memory"
            :title="i18nLocal.t('tip.pod_memory')"
            unit="B"
          />
        </v-col>
        <template v-if="hasGpu">
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="gpu"
              :title="i18nLocal.t('tip.pod_gpu')"
              type="%"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="gpuMemory"
              :title="i18nLocal.t('tip.pod_gpu_memory')"
              type="%"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="gpuTemp"
              :title="i18nLocal.t('tip.gpu_temp')"
              unit="°C"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="gpuPower"
              :title="i18nLocal.t('tip.gpu_power')"
              unit="W"
            />
          </v-col>
        </template>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="pod"
            :metrics="networkin"
            :title="i18nLocal.t('tip.traffic_in')"
            type="network"
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="pod"
            :metrics="networkout"
            :title="i18nLocal.t('tip.traffic_out')"
            type="network"
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { Pod } from '@kubegems/api/typed/pod';
  import { Matrix } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import {
    NVIDIA_CPU_PROMQL,
    NVIDIA_MEMORY_PROMQL,
    NVIDIA_POWER_PROMQL,
    NVIDIA_TEMP_PROMQL,
    POD_CPU_USAGE_PROMQL,
    POD_MEMORY_USAGE_PROMQL,
    POD_NETWORK_IN_PROMQL,
    POD_NETWORK_OUT_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import moment from 'moment';
  import { ComputedRef, computed, onUnmounted, reactive, ref, watch } from 'vue';

  import { Instance } from '../../../api/instance';
  import { Job } from '../../../api/job';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
      instanceMap?: { [key: string]: Instance };
    }>(),
    {
      job: void 0,
      instanceMap: void 0,
    },
  );

  const hasGpu: ComputedRef<boolean> = computed(() => {
    return props.job?.config.roles.some((role) => {
      return props.instanceMap?.[role.sku?.toLocaleLowerCase()]?.resources.some((r) => {
        return r.resourceName?.indexOf('nvidia.com/gpu') > -1;
      });
    });
  });

  const store = useStore();
  const i18nLocal = useI18n();

  const params = reactive({
    start: void 0,
    end: void 0,
  });

  const podItems = ref<Pod[]>([]);
  const getPodList = async (): Promise<void> => {
    podItems.value = await new Job(props.job).getPodListInJob();
    datetimeChanged();
  };

  watch(
    () => props.job,
    (newValue) => {
      if (newValue && newValue.name) {
        getPodList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  let timeinterval = ref(void 0);
  const loadMetrics = () => {
    if (timeinterval) clearInterval(timeinterval);
    loadData();
    timeinterval.value = setInterval(() => {
      params.start = moment(params.start).utc().add(30, 'seconds').format();
      params.end = moment(params.end).utc().add(30, 'seconds').format();
      loadData();
    }, 1000 * 30);
  };

  onUnmounted(() => {
    if (timeinterval.value) clearInterval(timeinterval.value);
  });

  const loadData = () => {
    podCPUUsage();
    podMemoryUsage();
    podNetworkIn();
    podNetworkOut();
    podGpuUsage();
    podGpuMemoryUsage();
    podGpuTemp();
    podGpuPower();
  };

  const cpu = ref<Matrix[]>([]);
  const podCPUUsage = async (): Promise<void> => {
    const query = POD_CPU_USAGE_PROMQL.replaceAll(
      '$1',
      podItems.value
        .map((p) => {
          return p.metadata.name;
        })
        .join('|'),
    ).replaceAll(
      '$2',
      podItems.value
        .map((p) => {
          return p.metadata.namespace;
        })
        .join('|'),
    );
    const data = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      Object.assign(params, { query: query, noprocessing: true }),
    );
    if (data) cpu.value = data;
  };

  const memory = ref<Matrix[]>([]);
  const podMemoryUsage = async (): Promise<void> => {
    const query = POD_MEMORY_USAGE_PROMQL.replaceAll(
      '$1',
      podItems.value
        .map((p) => {
          return p.metadata.name;
        })
        .join('|'),
    ).replaceAll(
      '$2',
      podItems.value
        .map((p) => {
          return p.metadata.namespace;
        })
        .join('|'),
    );
    const data = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      Object.assign(params, { query: query, noprocessing: true }),
    );
    if (data) memory.value = data;
  };

  const networkin = ref<Matrix[]>([]);
  const podNetworkIn = async (): Promise<void> => {
    const query = POD_NETWORK_IN_PROMQL.replaceAll(
      '$1',
      podItems.value
        .map((p) => {
          return p.metadata.name;
        })
        .join('|'),
    ).replaceAll(
      '$2',
      podItems.value
        .map((p) => {
          return p.metadata.namespace;
        })
        .join('|'),
    );
    const data = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      Object.assign(params, { query: query, noprocessing: true }),
    );
    if (data) networkin.value = data;
  };

  const networkout = ref<Matrix[]>([]);
  const podNetworkOut = async (): Promise<void> => {
    const query = POD_NETWORK_OUT_PROMQL.replaceAll(
      '$1',
      podItems.value
        .map((p) => {
          return p.metadata.name;
        })
        .join('|'),
    ).replaceAll(
      '$2',
      podItems.value
        .map((p) => {
          return p.metadata.namespace;
        })
        .join('|'),
    );
    const data = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      Object.assign(params, { query: query, noprocessing: true }),
    );
    if (data) networkout.value = data;
  };

  const gpu = ref<Matrix[]>([]);
  const podGpuUsage = async (): Promise<void> => {
    const pods = podItems.value
      .map((p) => {
        return p.metadata.name;
      })
      .join('|');
    if (pods) {
      const query = NVIDIA_CPU_PROMQL.replaceAll('$1', pods);
      const data = await new Matrix().getMatrix(
        store.getters.Region().ClusterName,
        Object.assign(params, { query: query, noprocessing: true }),
      );
      if (data) gpu.value = data;
    }
  };

  const gpuMemory = ref<Matrix[]>([]);
  const podGpuMemoryUsage = async (): Promise<void> => {
    const pods = podItems.value
      .map((p) => {
        return p.metadata.name;
      })
      .join('|');
    if (pods) {
      const query = NVIDIA_MEMORY_PROMQL.replaceAll('$1', pods);
      const data = await new Matrix().getMatrix(
        store.getters.Region().ClusterName,
        Object.assign(params, { query: query, noprocessing: true }),
      );
      if (data) gpuMemory.value = data;
    }
  };

  const gpuTemp = ref<Matrix[]>([]);
  const podGpuTemp = async (): Promise<void> => {
    const pods = podItems.value
      .map((p) => {
        return p.metadata.name;
      })
      .join('|');
    if (pods) {
      const query = NVIDIA_TEMP_PROMQL.replaceAll('$1', pods);
      const data = await new Matrix().getMatrix(
        store.getters.Region().ClusterName,
        Object.assign(params, { query: query, noprocessing: true }),
      );
      if (data) gpuTemp.value = data;
    }
  };

  const gpuPower = ref<Matrix[]>([]);
  const podGpuPower = async (): Promise<void> => {
    const pods = podItems.value
      .map((p) => {
        return p.metadata.name;
      })
      .join('|');
    if (pods) {
      const query = NVIDIA_POWER_PROMQL.replaceAll('$1', pods);
      const data = await new Matrix().getMatrix(
        store.getters.Region().ClusterName,
        Object.assign(params, { query: query, noprocessing: true }),
      );
      if (data) gpuPower.value = data;
    }
  };

  const date = ref([]);
  const datetimeChanged = () => {
    if (date.value?.length === 2) {
      params.start = moment(date.value[0]).utc().format();
      params.end = moment(date.value[1]).utc().format();
      loadMetrics();
    }
  };
</script>
