<!--
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
    <v-card-text class="pa-5">
      <div>
        <div class="text-h6 text-start font-weight-medium text--primary">{{ name }}</div>
      </div>
      <div class="d-flex justify-center">
        <div>
          <img class="mt-4" :src="`/icon/common/${icon}`" width="56px" />
        </div>
        <div class="ml-4 d-flex">
          <h2 class="text-h4 text--primary font-weight-regular mt-6"> {{ v }}% </h2>
          <div class="text-body-1 mt-9 ml-1">({{ i18nLocal.t('tip.trigger_val') }})</div>
        </div>
      </div>
      <div class="ml-4">
        <BaseAreaChart
          v-if="metrics && metrics.length"
          :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
          :extend-height="60"
          :global-plugins-check="false"
          label="pod"
          :metrics="metrics"
          :precision="1"
          sample
          single-tooptip
          time-type="timeseries"
          title=""
          type=""
          unit="%"
        />
        <div v-else class="text-center text-body-2 text--primary my-6">{{ i18nLocal.t('tip.no_metrics') }}</div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { Matrix } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import {
    PAI_JOB_CPU_PRCENTAGE_PROMQL,
    PAI_JOB_GPU_PRCENTAGE_PROMQL,
    PAI_JOB_MEMORY_PRCENTAGE_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import { constructPromQLByOperator } from '@kubegems/libs/utils/prometheus';
  import moment from 'moment';
  import { onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job } from '../../../../api/job';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      icon: string;
      name: string;
      type: string;
      v: string;
      job?: Job;
    }>(),
    {
      icon: '',
      name: '',
      type: '',
      v: '',
      job: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();

  const params = reactive({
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
  const podPrcentage = async (start = null, end = null): Promise<void> => {
    let query = '';
    if (props.type === 'cpu') query = PAI_JOB_CPU_PRCENTAGE_PROMQL;
    else if (props.type === 'memory') query = PAI_JOB_MEMORY_PRCENTAGE_PROMQL;
    else if (props.type === 'gpu') query = PAI_JOB_GPU_PRCENTAGE_PROMQL;
    query = query.replaceAll('$1', `${props.job.tenant}-${props.job.name}-.*`);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      metrics.value = data;
    }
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
