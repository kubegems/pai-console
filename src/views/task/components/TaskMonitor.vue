<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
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
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.pod_cpu')"
            type=""
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.pod_memory')"
            type=""
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.pod_gpu')"
            type=""
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.pod_gpu_memory')"
            type=""
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.traffic_in')"
            type=""
          />
        </v-col>
        <v-col cols="6">
          <BaseAreaChart
            :global-plugins-check="false"
            label="name"
            :metrics="[]"
            :title="i18nLocal.t('tip.traffic_out')"
            type=""
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import moment from 'moment';
  import { reactive, ref } from 'vue';

  import { useI18n } from '../i18n';

  const store = useStore();
  const i18nLocal = useI18n();

  const params = reactive({
    start: undefined,
    end: undefined,
  });

  let timeinterval = ref(undefined);
  const loadMetrics = () => {
    if (timeinterval) clearInterval(timeinterval);
    loadData();
    timeinterval.value = setInterval(() => {
      params.start = moment(params.start).utc().add(30, 'seconds').format();
      params.end = moment(params.end).utc().add(30, 'seconds').format();
      loadData();
    }, 1000 * 30);
  };

  const loadData = () => {
    return;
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
