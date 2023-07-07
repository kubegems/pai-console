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
  <v-card class="overflow-hidden" elevation="0">
    <v-card-text class="pb-1">
      <div class="d-flex align-center">
        <h2 class="text-h6 text-h6 mb-1 primary--text">数据</h2>
      </div>
      <!-- lists -->
      <div v-for="(item, key) in totalMap || {}" :key="key" class="px-2">
        <template v-if="['workspace', 'modelset', 'dataset'].indexOf(key) > -1">
          <div class="d-flex align-center py-2">
            <div class>
              <v-btn class="elevation-0" color="primary" dark fab small>
                <v-icon>{{ iconMap[key] }}</v-icon>
              </v-btn>
            </div>
            <div class="ml-2">
              <h4 class="text-subtitle-1 mb-1 mt-n1">
                {{ i18nLocal.t(`tip.${key}`) }}
              </h4>
              <span class="text-grey-darken-1 text-subtitle-2 d-block text-truncate">{{ key }}</span>
            </div>
            <div class="ml-auto">
              <div class="text-h5">
                <v-btn class="elevation-0" color="primary" dark fab small @click="openPanel(key)">
                  {{ item }}
                </v-btn>
              </div>
            </div>
          </div>
        </template>
      </div>
    </v-card-text>

    <!-- <BaseAreaChart
      :class="`px-4 float-right clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')} mb-4`"
      :extend-height="100"
      :global-plugins-check="false"
      :metrics="totalMetrics"
      sample
      title=""
      unit=""
    /> -->

    <v-sparkline
      auto-draw
      auto-line-width
      class="mb-4 mx-4"
      color="primary"
      fill
      :height="94"
      :line-width="2"
      :padding="2"
      smooth
      :value="totalMetrics"
    />

    <FilePanel ref="panel" />
  </v-card>
</template>

<script lang="ts" setup>
  import { Matrix } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_SET_COUNT_TOTAL_PROMQL } from '@kubegems/libs/constants/prometheus';
  import moment from 'moment';
  import { onMounted, ref } from 'vue';

  import { useI18n } from '../../i18n';
  import FilePanel from './FilePanel.vue';

  withDefaults(
    defineProps<{
      totalMap: { workspace: number; dataset: number; modelset: number };
    }>(),
    {
      totalMap: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();

  const panel = ref(null);
  const openPanel = (type: string) => {
    panel.value.init(type);
    panel.value.open();
  };

  const iconMap = {
    workspace: 'mdi-home',
    dataset: 'mdi-database',
    modelset: 'mdi-microsoft',
  };

  const totalMetrics = ref([]);
  const getMetrics = async (): Promise<void> => {
    const query = PAI_SET_COUNT_TOTAL_PROMQL.replaceAll('$1', store.getters.Tenant().TenantName);
    const data = await new Matrix().getMatrix(store.getters.Region().ClusterName, {
      query: query,
      noprocessing: true,
      start: moment().utc().add(-7, 'days').format(),
      end: moment().utc().format(),
    });
    const [_metrics] = data;
    if (_metrics) {
      totalMetrics.value = _metrics.values.map((d) => {
        return parseInt(d[1] as string);
      });
    }
  };

  onMounted(() => {
    getMetrics();
  });
</script>
