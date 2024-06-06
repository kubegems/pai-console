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
  <BasePanel
    v-model="state.panel"
    icon="mdi-chart-areaspline"
    :title="i18nLocal.t('tip.client_monitor')"
    :width="`65%`"
    @dispose="dispose"
  >
    <template #header>
      <span class="ml-3 text-subtitle-2 white--text" />
    </template>
    <template #action>
      <v-flex class="d-flex justify-end mt-n1">
        <BaseAggChartOperator v-model="operator" />
        <BaseDatetimePicker v-model="date" :default-value="30" @change="datetimeChanged" />
      </v-flex>
    </template>
    <template #content>
      <v-card
        :key="key"
        flat
        :style="{ overflow: 'auto', maxHeight: `calc((100vh - 64px) / ${store.state.Scale} - 1px)` }"
      >
        <v-card-text :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`">
          <v-row>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="cpu"
                :title="i18nLocal.t('tip.used', [i18n.t('resource.cpu')])"
                type="cpu"
              />
            </v-col>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="memory"
                :title="i18nLocal.t('tip.used', [i18n.t('resource.memory')])"
                unit="MB"
              />
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="requestDuration"
                :title="i18nLocal.t('tip.request_duration')"
                unit="s"
              />
            </v-col>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="fileOpen"
                :title="i18nLocal.t('tip.file_open')"
                type="count"
              />
            </v-col>

            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="readSizeDis"
                :title="i18nLocal.t('tip.read_size_dis')"
                unit="MB"
              />
            </v-col>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="writeSizeDis"
                :title="i18nLocal.t('tip.write_size_dis')"
                unit="MB"
              />
            </v-col>

            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="cacheSize"
                :title="i18nLocal.t('tip.cache_size')"
                unit="MB"
              />
            </v-col>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="cacheHit"
                :title="i18nLocal.t('tip.cache_hit')"
                unit="%"
              />
            </v-col>

            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="readCacheDuration"
                :title="i18nLocal.t('tip.read_cache_duration')"
                type="s"
              />
            </v-col>
            <v-col cols="6">
              <BaseAreaChart
                :global-plugins-check="false"
                label="pod"
                :metrics="writeCacheDuration"
                :title="i18nLocal.t('tip.write_cache_duration')"
                unit="s"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </template>
  </BasePanel>
</template>

<script lang="ts" setup>
  import { Matrix } from '@kubegems/api/typed/prometheus';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import {
    PAI_JUICE_CACHE_SIZE_PROMQL,
    PAI_JUICE_CPU_PROMQL,
    PAI_JUICE_HIT_PRCENTAGE_PROMQL,
    PAI_JUICE_MEMORY_PROMQL,
    PAI_JUICE_OPEN_HANDLERS_PROMQL,
    PAI_JUICE_OPS_DYRATION_PROMQL,
    PAI_JUICE_READ_CACHE_DURATION_PROMQL,
    PAI_JUICE_READ_SIZE_PROMQL,
    PAI_JUICE_WREITE_CACHE_DURATION_PROMQL,
    PAI_JUICE_WRITE_SIZE_PROMQL,
  } from '@kubegems/libs/constants/prometheus';
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { constructPromQLByOperator } from '@kubegems/libs/utils/prometheus';
  import moment from 'moment';
  import { onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const store = useStore();
  const i18n = useGlobalI18n();

  const state = reactive({
    panel: false,
  });

  const open = (): void => {
    state.panel = true;
  };

  const key = ref(randomString(6));
  const pod = ref('');
  const init = (item: any): void => {
    pod.value = item.client;
    key.value = randomString(6);
    datetimeChanged();
  };

  defineExpose({
    open,
    init,
  });

  const dispose = () => {
    state.panel = false;
    operator.value = 'default';
    date.value = [];
    if (_cancel) _cancel();
  };

  const params = { start: '', end: '' };
  const date = ref([]);
  const datetimeChanged = (): void => {
    if (date.value?.length === 2) {
      params.start = moment(date.value[0]).utc().format();
      params.end = moment(date.value[1]).utc().format();
      loadMetrics();
    }
  };

  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  const loadMetrics = async (): Promise<void> => {
    if (_cancel) _cancel();
    const { cancel } = useRequest(loadData, {
      pollingInterval: 1000 * 30,
    });
    _cancel = cancel;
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

  const loadData = async (): Promise<void> => {
    params.start = moment(params.start).utc().add(30, 'seconds').format();
    params.end = moment(params.end).utc().add(30, 'seconds').format();
    podCPUUsage();
    podMemoryUsage();
    jfsRequestDuration();
    jfsFileOpen();
    jfsReadSizeDis();
    jfsWriteSizeDis();
    jfsCacheSize();
    jfsCacheHitRate();
    jfsReadCacheDuration();
    jfsWriteCacheDuration();
  };

  const getParams = (query: string, start: number, end: number): { [key: string]: any } => {
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    let _params = Object.assign(params, { query: query, noprocessing: true });
    if (start && end) {
      _params = Object.assign(_params, { start: moment(start).utc().format(), end: moment(end).utc().format() });
    }
    return _params;
  };

  const cpu = ref<Matrix[]>([]);
  const podCPUUsage = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_CPU_PROMQL.replaceAll('$1', pod.value).replaceAll('$2', 'juicefs-system');
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      cpu.value = data;
    }
  };

  const memory = ref<Matrix[]>([]);
  const podMemoryUsage = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_MEMORY_PROMQL.replaceAll('$1', pod.value).replaceAll('$2', 'juicefs-system');
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      memory.value = data;
    }
  };

  const requestDuration = ref<Matrix[]>([]);
  const jfsRequestDuration = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_OPS_DYRATION_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      requestDuration.value = data;
    }
  };

  const fileOpen = ref<Matrix[]>([]);
  const jfsFileOpen = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_OPEN_HANDLERS_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      fileOpen.value = data;
    }
  };

  const readSizeDis = ref<Matrix[]>([]);
  const jfsReadSizeDis = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_READ_SIZE_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      readSizeDis.value = data;
    }
  };

  const writeSizeDis = ref<Matrix[]>([]);
  const jfsWriteSizeDis = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_WRITE_SIZE_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      writeSizeDis.value = data;
    }
  };

  const cacheSize = ref<Matrix[]>([]);
  const jfsCacheSize = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_CACHE_SIZE_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      cacheSize.value = data;
    }
  };

  const cacheHit = ref<Matrix[]>([]);
  const jfsCacheHitRate = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_HIT_PRCENTAGE_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      cacheHit.value = data;
    }
  };

  const readCacheDuration = ref<Matrix[]>([]);
  const jfsReadCacheDuration = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_READ_CACHE_DURATION_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      readCacheDuration.value = data;
    }
  };

  const writeCacheDuration = ref<Matrix[]>([]);
  const jfsWriteCacheDuration = async (start = null, end = null): Promise<void> => {
    let query = PAI_JUICE_WREITE_CACHE_DURATION_PROMQL.replaceAll('$1', pod.value);
    query = constructPromQLByOperator(operator.value, query, params.start, params.end);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, getParams(query, start, end));
    if (data) {
      writeCacheDuration.value = data;
    }
  };
</script>
