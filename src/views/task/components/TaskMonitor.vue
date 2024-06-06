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
  <div>
    <v-card outlined>
      <v-card-title class="pt-4 pb-0">
        <BaseLogo class="mr-1" icon-name="kubernetes" :ml="0" :top="8" :width="24" />
        <span class="text-body-1 text--primary mr-4">{{ i18nLocal.t('tip.container_monitor') }}</span>

        <v-flex>
          <v-flex class="float-left">
            <v-sheet class="text-body-2 text--darken-1">
              <JobSelect v-model="pod" :pods="podItems" @change="jobChanged" />
            </v-sheet>
          </v-flex>
          <v-flex class="justify-end d-flex">
            <BaseAggChartOperator v-model="operator" />
            <BaseDatetimePicker v-model="date" :default-value="30" @change="datetimeChanged" />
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
              zoom
              @refresh="podCPUUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="memory"
              :title="i18nLocal.t('tip.pod_memory')"
              unit="MB"
              zoom
              @refresh="podMemoryUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="networkin"
              :title="i18nLocal.t('tip.traffic_in')"
              type="network"
              zoom
              @refresh="podNetworkIn"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="pod"
              :metrics="networkout"
              :title="i18nLocal.t('tip.traffic_out')"
              type="network"
              zoom
              @refresh="podNetworkOut"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card v-if="hasGpu" class="mt-3" outlined>
      <v-card-title class="pt-4 pb-0">
        <BaseLogo class="mr-1" :icon-name="deviceMap.icon" :ml="0" :top="8" :width="24" />
        <span class="text-body-1 text--primary">{{
          deviceMap.t ? (deviceMap.t === 'gpu' ? i18n.t('tab.gpu_monitor') : i18n.t('tab.npu_monitor')) : ''
        }}</span>
      </v-card-title>
      <v-card-text :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`">
        <v-row v-if="deviceMap.t === 'gpu'">
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="gpu"
              :title="i18nLocal.t('tip.pod_gpu')"
              type="%"
              zoom
              @refresh="podGpuUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="gpuMemory"
              :title="i18nLocal.t('tip.pod_gpu_memory')"
              type="%"
              zoom
              @refresh="podGpuMemoryUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="gpuTemp"
              :title="i18nLocal.t('tip.gpu_temp')"
              unit="°C"
              zoom
              @refresh="podGpuTemp"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="gpuPower"
              :title="i18nLocal.t('tip.gpu_power')"
              unit="W"
              zoom
              @refresh="podGpuPower"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="nvlinkBandwidth"
              :title="i18nLocal.t('tip.nvilink_bandwidth')"
              unit="MB/s"
              zoom
              @refresh="podGPUNvlinkBandwidth"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="xidError"
              :title="i18nLocal.t('tip.xid_error')"
              type=""
              zoom
              @refresh="podGPUXidError"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="pcieTx"
              :title="i18nLocal.t('tip.pcie_tx')"
              unit="B/s"
              zoom
              @refresh="podGPUPcieTx"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="pcieRx"
              :title="i18nLocal.t('tip.pcie_rx')"
              unit="B/s"
              zoom
              @refresh="podGPUPcieRx"
            />
          </v-col>
        </v-row>
        <v-row v-else-if="deviceMap.t === 'npu'">
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npu"
              :title="i18nLocal.t('tip.pod_npu')"
              type="%"
              zoom
              @refresh="podNPUUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuMemory"
              :title="i18nLocal.t('tip.pod_npu_memory')"
              unit="MB"
              zoom
              @refresh="podNPUMemoryUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuTemp"
              :title="i18nLocal.t('tip.npu_temp')"
              unit="°C"
              zoom
              @refresh="podNpuTemp"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuPower"
              :title="i18nLocal.t('tip.npu_power')"
              unit="W"
              zoom
              @refresh="podNpuPower"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuFreq"
              :title="i18nLocal.t('tip.npu_freq')"
              unit="MHZ"
              zoom
              @refresh="podNpuFreq"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuHBMMemory"
              :title="i18nLocal.t('tip.npu_hbm_memory')"
              unit="MB"
              zoom
              @refresh="podNpuHBMMemory"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="npuBandWidth"
              :title="i18nLocal.t('tip.npu_band_width')"
              unit="MB/s"
              zoom
              @refresh="podNpuBandWidth"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card class="mt-3" outlined>
      <v-card-title class="pt-4 pb-0">
        <BaseLogo class="mr-1" :icon-name="deviceMap.cpu" :ml="0" :top="8" :width="24" />
        <span class="text-body-1 text--primary">{{ i18nLocal.t('tip.node_monitor') }}</span>
        <span class="text-body-1 text--primary ml-4">{{ pod ? pod.spec.nodeName : '' }}</span>
      </v-card-title>
      <v-card-text :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`">
        <v-row>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="load"
              :title="i18nLocal.t('tip.load')"
              type=""
              zoom
              @refresh="nodeLoadRange"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="node"
              :metrics="nodeCpu"
              :title="i18nLocal.t('tip.cpu_rate')"
              type="%"
              zoom
              @refresh="nodeCPUUsage"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="node"
              :metrics="nodeMemory"
              :title="i18nLocal.t('tip.memory_rate')"
              type="%"
              zoom
              @refresh="nodeMemoryUsage"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="memoryUsed"
              :title="i18nLocal.t('tip.memory_used_status')"
              type="memory"
              zoom
              @refresh="nodeMemoryUsed"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="device"
              :metrics="disk"
              :title="i18nLocal.t('tip.remain_storage')"
              type="storage"
              zoom
              @refresh="nodeDiskSize"
            />
          </v-col>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="diskiops"
              :title="i18nLocal.t('tip.disk_iops')"
              type=""
              zoom
              @refresh="nodeDiskIOPS"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <BaseAreaChart
              :global-plugins-check="false"
              label="name"
              :metrics="network"
              :title="i18nLocal.t('tip.network')"
              type="network"
              zoom
              @refresh="nodeNetworkUsage"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { Pod } from '@kubegems/api/typed/pod';
  import { Matrix } from '@kubegems/api/typed/prometheus';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import {
    GPU_POWER_PROMQL,
    GPU_PROMQL,
    GPU_TEMP_PROMQL,
    NODE_CPU_USAGE_PROMQL,
    NODE_DISK_AVAILABLE_SIZE_PROMQL,
    NODE_DISK_READ_IOPS_PROMQL,
    NODE_DISK_WRITE_IOPS_PROMQL,
    NODE_LOAD15_PROMQL,
    NODE_LOAD1_PROMQL,
    NODE_LOAD5_PROMQL,
    NODE_MEMORY_BUFFER_PROMQL,
    NODE_MEMORY_CACHED_PROMQL,
    NODE_MEMORY_TOTAL_PROMQL,
    NODE_MEMORY_USAGE_PROMQL,
    NODE_MEMORY_USED_PROMQL,
    NODE_NETWORK_IN_PROMQL,
    NODE_NETWORK_OUT_PROMQL,
    PAI_JOB_GPU_MEMORY_BY_POD_PROMQL,
    PAI_NPU_BANDWIDTH_RX_PROMQL,
    PAI_NPU_BANDWIDTH_TX_PROMQL,
    PAI_NPU_FREQ_PROMQL,
    PAI_NPU_HBM_MEMORY_TOTAL_PROMQL,
    PAI_NPU_HBM_MEMORY_USED_PROMQL,
    PAI_NPU_MEMORY_TOTAL_PROMQL,
    PAI_NPU_MEMORY_USED_PROMQL,
    PAI_NPU_POWER_PROMQL,
    PAI_NPU_TEMPERATURE_PROMQL,
    PAI_NPU_USAGE_PROMQL,
    PAI_NVLINK_BANDWIDTH_PROMQL,
    PAI_PCIE_RX_BYTES_PROMQL,
    PAI_PCIE_TX_BYTES_PROMQL,
    PAI_XID_ERRORS_PROMQL,
    POD_CPU_USAGE_PROMQL,
    POD_MEMORY_USAGE_PROMQL,
    POD_NETWORK_IN_PROMQL,
    POD_NETWORK_OUT_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import { gpuFilterCondition } from '@kubegems/libs/utils/gpu';
  import { constructPromQLByOperator } from '@kubegems/libs/utils/prometheus';
  import moment from 'moment';
  import { ComputedRef, computed, onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job } from '../../../api/job';
  import { useI18n } from '../i18n';
  import JobSelect from './JobSelect.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const hasGpu: ComputedRef<boolean> = computed(() => {
    return props.job?.config?.roles?.some((role) => {
      return role.skuDetails?.resources?.some((r) => {
        return gpuFilterCondition(r);
      });
    });
  });

  const store = useStore();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const params = reactive<any>({
    start: void 0,
    end: void 0,
  });

  const pod = ref<Pod>(void 0);
  const podItems = ref<Pod[]>([]);
  const getPodList = async (): Promise<void> => {
    podItems.value = await new Job(props.job).getPodListInJob();
    if (podItems.value?.length === 0) {
      props.job?.config?.roles?.forEach((r) => {
        podItems.value.push(
          new Pod({
            metadata: {
              name: `${store.getters.Tenant().TenantName}-${props.job?.name}-${r.name}-0`,
              namespace: SERVICE_PAI,
            },
            spec: {
              nodeName: '',
            },
          }),
        );
      });
    }
    pod.value = podItems.value?.[0];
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

  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  const jobChanged = async (): Promise<void> => {
    params.start = moment(date.value[0]).utc().format();
    params.end = moment(date.value[1]).utc().format();
    if (_cancel) _cancel();
    const { cancel } = useRequest(loadData, {
      pollingInterval: 1000 * 30,
    });
    _cancel = cancel;
  };

  const deviceMap = ref<any>({});
  const getDeviceMap = () => {
    const role = props.job?.config?.roles?.find((r) => pod.value.metadata.name.indexOf(r.name) > -1);
    if (role) {
      role.skuDetails?.resources?.forEach((r) => {
        if (r.resourceName.indexOf('nvidia.com') > -1) {
          deviceMap.value = { ...deviceMap.value, t: 'gpu', icon: 'nvidia' };
        }
        if (r.resourceName.indexOf('huawei.com') > -1) {
          deviceMap.value = { ...deviceMap.value, t: 'npu', icon: 'huawei' };
        }
        if (r.resourceName === 'cpu') {
          deviceMap.value = { ...deviceMap.value, cpu: r.name };
        }
      });
    }
  };

  const loadData = async (): Promise<void> => {
    params.start = moment(params.start).utc().add(30, 'seconds').format();
    params.end = moment(params.end).utc().add(30, 'seconds').format();
    getDeviceMap();
    podCPUUsage();
    podMemoryUsage();
    podNetworkIn();
    podNetworkOut();
    if (hasGpu.value && deviceMap.value.t === 'gpu') {
      podGpuUsage();
      podGpuMemoryUsage();
      podGpuTemp();
      podGpuPower();
      podGPUNvlinkBandwidth();
      podGPUXidError();
      podGPUPcieTx();
      podGPUPcieRx();
    } else if (hasGpu.value && deviceMap.value.t === 'npu') {
      podNPUUsage();
      podNPUMemoryUsage();
      podNpuTemp();
      podNpuPower();
      podNpuFreq();
      podNpuHBMMemory();
      podNpuBandWidth();
    }

    nodeLoadRange();
    nodeCPUUsage();
    nodeMemoryUsage();
    nodeMemoryUsed();
    nodeDiskSize();
    nodeDiskIOPS();
    nodeNetworkUsage();
  };

  const operator = ref('default');
  watch(
    () => operator.value,
    () => {
      loadData();
    },
    {
      deep: true,
    },
  );

  const getParams = (query: string, start: number, end: number): { [key: string]: any } => {
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    return _params;
  };

  const npu = ref<Matrix[]>([]);
  const podNPUUsage = async (start = null, end = null): Promise<void> => {
    let query = PAI_NPU_USAGE_PROMQL.replaceAll('$1', pod?.value?.metadata?.name).replaceAll(
      '$2',
      pod?.value?.metadata?.namespace,
    );
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data?.length > 0)
      data?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']}`;
      });
    if (data) npu.value = data;
  };

  const npuMemory = ref<Matrix[]>([]);
  const podNPUMemoryUsage = async (start = null, end = null): Promise<void> => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_MEMORY_USED_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data1?.length > 0)
      data1?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} Used`;
      });
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_MEMORY_TOTAL_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data2?.length > 0)
      data2?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} Total`;
      });

    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);

    npuMemory.value = data;
  };

  const npuTemp = ref<Matrix[]>([]);
  const podNpuTemp = async (start = null, end = null): Promise<void> => {
    let query = PAI_NPU_TEMPERATURE_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data?.length > 0)
      data?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']}`;
      });
    if (data) npuTemp.value = data;
  };

  const npuPower = ref<Matrix[]>([]);
  const podNpuPower = async (start = null, end = null): Promise<void> => {
    let query = PAI_NPU_POWER_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, _params);
    if (data?.length > 0)
      data?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']}`;
      });
    if (data) npuPower.value = data;
  };

  const npuFreq = ref<Matrix[]>([]);
  const podNpuFreq = async (start = null, end = null): Promise<void> => {
    let query = PAI_NPU_FREQ_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, _params);
    if (data?.length > 0)
      data?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']}`;
      });
    if (data) npuFreq.value = data;
  };

  const npuHBMMemory = ref<Matrix[]>([]);
  const podNpuHBMMemory = async (start = null, end = null): Promise<void> => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_HBM_MEMORY_USED_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data1?.length > 0)
      data1?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} Used`;
      });
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_HBM_MEMORY_TOTAL_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data2?.length > 0)
      data2?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} Total`;
      });

    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);

    npuHBMMemory.value = data;
  };

  const npuBandWidth = ref<Matrix[]>([]);
  const podNpuBandWidth = async (start = null, end = null): Promise<void> => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_BANDWIDTH_RX_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data1?.length > 0)
      data1?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} ${i18nLocal.t('tip.npu_band_width_rx').toString()}`;
      });
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(PAI_NPU_BANDWIDTH_TX_PROMQL.replaceAll('$1', pod?.value?.metadata?.name), start, end),
    );
    if (data2?.length > 0)
      data2?.forEach((d) => {
        d.metric['name'] = `npu-${d.metric['id']} ${i18nLocal.t('tip.npu_band_width_tx').toString()}`;
      });

    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);

    npuBandWidth.value = data;
  };

  const cpu = ref<Matrix[]>([]);
  const podCPUUsage = async (start = null, end = null): Promise<void> => {
    let query = POD_CPU_USAGE_PROMQL.replaceAll('$1', pod?.value?.metadata?.name).replaceAll(
      '$2',
      pod?.value?.metadata?.namespace,
    );
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) cpu.value = data;
  };

  const memory = ref<Matrix[]>([]);
  const podMemoryUsage = async (start = null, end = null): Promise<void> => {
    let query = POD_MEMORY_USAGE_PROMQL.replaceAll('$1', pod?.value?.metadata?.name).replaceAll(
      '$2',
      pod?.value?.metadata?.namespace,
    );
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) memory.value = data;
  };

  const networkin = ref<Matrix[]>([]);
  const podNetworkIn = async (start = null, end = null): Promise<void> => {
    let query = POD_NETWORK_IN_PROMQL.replaceAll('$1', pod?.value?.metadata?.name).replaceAll(
      '$2',
      pod?.value?.metadata?.namespace,
    );
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) networkin.value = data;
  };

  const networkout = ref<Matrix[]>([]);
  const podNetworkOut = async (start = null, end = null): Promise<void> => {
    let query = POD_NETWORK_OUT_PROMQL.replaceAll('$1', pod?.value?.metadata?.name).replaceAll(
      '$2',
      pod?.value?.metadata?.namespace,
    );
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) networkout.value = data;
  };

  const gpu = ref<Matrix[]>([]);
  const podGpuUsage = async (start = null, end = null): Promise<void> => {
    let query = GPU_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) gpu.value = data;
  };

  const gpuMemory = ref<Matrix[]>([]);
  const podGpuMemoryUsage = async (start = null, end = null): Promise<void> => {
    let query = PAI_JOB_GPU_MEMORY_BY_POD_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) gpuMemory.value = data;
  };

  const gpuTemp = ref<Matrix[]>([]);
  const podGpuTemp = async (start = null, end = null): Promise<void> => {
    let query = GPU_TEMP_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) gpuTemp.value = data;
  };

  const gpuPower = ref<Matrix[]>([]);
  const podGpuPower = async (start = null, end = null): Promise<void> => {
    let query = GPU_POWER_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, _params);
    if (data) gpuPower.value = data;
  };

  const nvlinkBandwidth = ref<Matrix[]>([]);
  const podGPUNvlinkBandwidth = async (start = null, end = null): Promise<void> => {
    let query = PAI_NVLINK_BANDWIDTH_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) nvlinkBandwidth.value = data;
  };

  const xidError = ref<Matrix[]>([]);
  const podGPUXidError = async (start = null, end = null): Promise<void> => {
    let query = PAI_XID_ERRORS_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) xidError.value = data;
  };

  const pcieTx = ref<Matrix[]>([]);
  const podGPUPcieTx = async (start = null, end = null): Promise<void> => {
    let query = PAI_PCIE_TX_BYTES_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) pcieTx.value = data;
  };

  const pcieRx = ref<Matrix[]>([]);
  const podGPUPcieRx = async (start = null, end = null): Promise<void> => {
    let query = PAI_PCIE_RX_BYTES_PROMQL.replaceAll('$1', pod?.value?.metadata?.name);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) pcieRx.value = data;
  };

  const memoryUsed = ref([]);
  const nodeMemoryUsed = async (start = null, end = null) => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_MEMORY_TOTAL_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data1?.length > 0) data1[0].metric['name'] = i18nLocal.t('tip.total_memory').toString();
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_MEMORY_USED_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data2?.length > 0) data2[0].metric['name'] = i18nLocal.t('tip.used_memory').toString();
    const data3 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_MEMORY_BUFFER_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data3?.length > 0) data3[0].metric['name'] = i18nLocal.t('tip.buffer_memory').toString();
    const data4 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_MEMORY_CACHED_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data4?.length > 0) data4[0].metric['name'] = i18nLocal.t('tip.cached_memory').toString();
    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);
    if (data3) data = data.concat(data3);
    if (data4) data = data.concat(data4);
    memoryUsed.value = data;
  };

  const load = ref([]);
  const nodeLoadRange = async (start = null, end = null) => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_LOAD1_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data1?.length > 0) data1[0].metric['name'] = i18nLocal.t('tip.load_1').toString();
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_LOAD5_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data2?.length > 0) data2[0].metric['name'] = i18nLocal.t('tip.load_5').toString();
    const data3 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_LOAD15_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data3?.length > 0) data3[0].metric['name'] = i18nLocal.t('tip.load_15').toString();
    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);
    if (data3) data = data.concat(data3);
    load.value = data;
  };

  const nodeCpu = ref([]);
  const nodeCPUUsage = async (start = null, end = null) => {
    let query = NODE_CPU_USAGE_PROMQL.replaceAll('$1', pod.value.spec.nodeName);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) nodeCpu.value = data;
  };

  const nodeMemory = ref([]);
  const nodeMemoryUsage = async (start = null, end = null) => {
    let query = NODE_MEMORY_USAGE_PROMQL.replaceAll('$1', pod.value.spec.nodeName);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) nodeMemory.value = data;
  };

  const network = ref([]);
  const nodeNetworkUsage = async (start = null, end = null) => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_NETWORK_IN_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data1?.length > 0) data1[0].metric['name'] = i18nLocal.t('tip.in_traffic').toString();
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_NETWORK_OUT_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data2?.length > 0) data2[0].metric['name'] = i18nLocal.t('tip.out_traffic').toString();
    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);
    network.value = data;
  };

  const disk = ref([]);
  const nodeDiskSize = async (start = null, end = null) => {
    let query = NODE_DISK_AVAILABLE_SIZE_PROMQL.replaceAll('$1', pod.value.spec.nodeName);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) disk.value = data;
  };

  const diskiops = ref([]);
  const nodeDiskIOPS = async (start = null, end = null) => {
    const data1 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_DISK_WRITE_IOPS_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data1?.length > 0) data1[0].metric['name'] = i18nLocal.t('tip.write_iops').toString();
    const data2 = await new Matrix().getMatrix(
      store.getters.Region().ClusterName,
      getParams(NODE_DISK_READ_IOPS_PROMQL.replaceAll('$1', pod.value.spec.nodeName), start, end),
    );
    if (data2?.length > 0) data2[0].metric['name'] = i18nLocal.t('tip.read_iops').toString();
    let data = [];
    if (data1) data = data.concat(data1);
    if (data2) data = data.concat(data2);
    diskiops.value = data;
  };

  const date = ref([]);
  const datetimeChanged = () => {
    if (date.value?.length === 2) {
      params.start = moment(date.value[0]).utc().format();
      params.end = moment(date.value[1]).utc().format();
      loadData();
    }
  };
</script>
