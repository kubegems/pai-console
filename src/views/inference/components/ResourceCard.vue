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
  <v-card height="100%" outlined>
    <v-card-text class="pa-2">
      <div>
        <div class="text-h6 text-start font-weight-medium text--primary">{{ name }}</div>
      </div>
      <div class="d-flex justify-center">
        <div>
          <img class="mt-4" :src="`/icon/common/${icon}`" width="46px" />
        </div>
        <div class="ml-4 d-flex">
          <h2 class="text-h5 text--primary font-weight-regular mt-6">
            {{ metrics && metrics.length ? last : '-' }}<span class="text-body-1">{{ tip }}</span>
          </h2>
        </div>
      </div>
      <div class="ml-4">
        <BaseAreaChart
          v-if="metrics && metrics.length"
          :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
          :extend-height="70"
          :global-plugins-check="false"
          :label="label"
          :metrics="metrics"
          :precision="1"
          sample
          single-tooptip
          time-type="timeseries"
          title=""
          type=""
          :unit="getUnit()"
        />
        <div v-else class="text-center text-body-2 text--primary my-6">{{ i18nLocal.t('tip.no_metrics') }}</div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { Matrix, Vector } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import {
    PAI_JOB_CPU_PRCENTAGE_PROMQL,
    PAI_JOB_GPU_MEMORY_PRCENTAGE_PROMQL,
    PAI_JOB_GPU_PRCENTAGE_PROMQL,
    PAI_JOB_MEMORY_PRCENTAGE_PROMQL,
    PAI_NGINX_REQUEST_DURATION_P99_PROMQL,
    PAI_NGINX_REQUEST_SUCCESS_PROMQL,
    PAI_NGINX_REQUEST_TOTAL_PROMQL,
    PAI_NPU_MEMORY_USAGE_PROMQL,
    PAI_NPU_USAGE_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import { constructPromQLByOperator } from '@kubegems/libs/utils/prometheus';
  import moment from 'moment';
  import { onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job } from '../../../api/job';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      icon: string;
      name: string;
      type: string;
      job?: Job;
    }>(),
    {
      icon: '',
      name: '',
      type: '',
      job: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();

  const params = reactive<any>({
    start: void 0,
    end: void 0,
  });

  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  const getParams = (query: string, start: number, end: number): { [key: string]: any } => {
    query = constructPromQLByOperator('default', query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    return _params;
  };

  const metrics = ref<Matrix[]>([]);
  const last = ref('');
  const label = ref('');
  const tip = ref('');
  const podPrcentage = async (start = null, end = null): Promise<void> => {
    let query = '';
    if (props.type === 'cpu') {
      query = PAI_JOB_CPU_PRCENTAGE_PROMQL;
      label.value = 'pod';
    } else if (props.type === 'memory') {
      query = PAI_JOB_MEMORY_PRCENTAGE_PROMQL;
      label.value = 'pod';
    } else if (props.type === 'gpu') {
      query = PAI_JOB_GPU_PRCENTAGE_PROMQL;
      label.value = 'device';
    } else if (props.type === 'npu') {
      query = PAI_NPU_USAGE_PROMQL;
      label.value = 'id';
    } else if (props.type === 'gpu_memory') {
      query = PAI_JOB_GPU_MEMORY_PRCENTAGE_PROMQL;
      label.value = 'device';
    } else if (props.type === 'npu_memory') {
      query = PAI_NPU_MEMORY_USAGE_PROMQL;
      label.value = 'id';
    } else if (props.type === 'qpm') {
      query = PAI_NGINX_REQUEST_TOTAL_PROMQL;
      label.value = 'pod';
    } else if (props.type === 'duration') {
      query = PAI_NGINX_REQUEST_DURATION_P99_PROMQL;
      label.value = 'pod';
    }
    query = query.replaceAll('$1', `${props.job?.tenant}-${props.job?.name}-.*`);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      metrics.value = data;
      if (
        props.type === 'cpu' ||
        props.type === 'memory' ||
        props.type === 'gpu' ||
        props.type === 'gpu_memory' ||
        props.type === 'npu' ||
        props.type === 'npu_memory'
      )
        last.value = `${parseFloat(
          (metrics.value?.[0]?.values?.[metrics.value?.[0]?.values?.length - 1]?.[1] as string) || '0',
        ).toFixed(1)}%`;
      else if (props.type === 'qpm') {
        const _d = await new Vector().getVector(
          store.getters.Region().ClusterName,
          getParams(
            PAI_NGINX_REQUEST_SUCCESS_PROMQL.replaceAll('$1', `${props.job?.tenant}-${props.job?.name}-.*`),
            start,
            end,
          ),
        );
        last.value = `${(metrics.value?.[0]?.values?.[metrics.value?.[0]?.values?.length - 1]?.[1] as string) || '0'}`;
        tip.value = `(${(
          (parseInt((_d?.[0]?.value?.[1] as string) || '0') /
            parseInt((metrics.value?.[0]?.values?.[metrics.value?.[0]?.values?.length - 1]?.[1] as string) || '1')) *
          100
        ).toFixed(1)}%)`;
      } else if (props.type === 'duration')
        last.value = `${parseFloat(
          (metrics.value?.[0]?.values?.[metrics.value?.[0]?.values?.length - 1]?.[1] as string) || '0',
        ).toFixed(1)}ms`;
    }
  };

  const getUnit = () => {
    if (
      props.type === 'cpu' ||
      props.type === 'memory' ||
      props.type === 'gpu' ||
      props.type === 'gpu_memory' ||
      props.type === 'npu' ||
      props.type === 'npu_memory'
    )
      return '%';
    else if (props.type === 'qpm') return 'count';
    else if (props.type === 'duration') return 's';
  };

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  const getMetrics = async (): Promise<void> => {
    params.start = moment(new Date()).utc().add(-30, 'minutes').format();
    params.end = moment(new Date()).utc().format();
    if (_cancel) _cancel();
    const { cancel } = useRequest(loadData, {
      pollingInterval: 1000 * 30,
    });
    _cancel = cancel;
  };

  const loadData = async (): Promise<void> => {
    params.start = moment(params.start).utc().add(30, 'seconds').format();
    params.end = moment(params.end).utc().add(30, 'seconds').format();
    podPrcentage();
  };

  watch(
    () => props.job,
    (newVal) => {
      if (newVal && newVal.name) getMetrics();
    },
    { deep: true, immediate: true },
  );
</script>
