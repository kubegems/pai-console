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
    <v-row>
      <v-col class="mb-2" cols="3">
        <v-card class="primary--text kubegems__pointer" flat theme="dark">
          <v-card-title class="text-h6"> {{ i18nLocal.t('tip.file_capacity') }} </v-card-title>

          <v-card-subtitle class="pt-3 text-h6">
            <v-btn class="elevation-0 mr-2" color="primary" dark fab small>
              <v-icon>mdi-bucket</v-icon>
            </v-btn>
            {{ i18nLocal.t('tip.usage') }} {{ metrics.progress ? metrics.progress.toFixed(2) : 0 }}%
          </v-card-subtitle>
        </v-card>
      </v-col>
      <v-col class="pb-0" cols="3">
        <v-card class="primary--text kubegems__pointer" flat theme="dark">
          <v-card-title class="text-h6"> {{ i18nLocal.t('tip.file_count') }} </v-card-title>

          <v-card-subtitle class="pt-3 text-h6">
            <v-btn class="elevation-0 mr-2" color="primary" dark fab small>
              <v-icon>mdi-file</v-icon>
            </v-btn>
            {{ metrics.count || 0 }}
          </v-card-subtitle>
        </v-card>
      </v-col>
      <v-col class="pb-0" cols="3">
        <v-card class="primary--text kubegems__pointer" flat theme="dark">
          <v-card-title class="text-h6"> {{ i18nLocal.t('tip.traffic_one_day') }} </v-card-title>

          <v-card-subtitle class="pt-3 text-h6">
            <v-btn class="elevation-0 mr-2" color="primary" dark fab small>
              <v-icon>mdi-earth</v-icon>
            </v-btn>
            {{ beautifyStorageUnit(traffic) }}
          </v-card-subtitle>
        </v-card>
      </v-col>
      <v-col class="pb-0" cols="3">
        <v-card class="primary--text kubegems__pointer" flat theme="dark">
          <v-card-title class="text-h6"> {{ i18nLocal.t('tip.request_one_day') }} </v-card-title>

          <v-card-subtitle class="pt-3 text-h6">
            <v-btn class="elevation-0 mr-2" color="primary" dark fab small>
              <v-icon>mdi-network</v-icon>
            </v-btn>
            {{ request }}
          </v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script lang="ts" setup>
  import { Vector } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_STORAGE_REQUEST, PAI_STORAGE_TRAFFIC } from '@kubegems/libs/constants/prometheus';
  import { beautifyFloatNum, beautifyStorageUnit, randomString, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { ref, watch } from 'vue';

  import { S3Bucket, SetBase } from '../../../api/base';
  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Workspace } from '../../../api/workspace';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();

  const metrics = ref<any>({});
  const key = ref('');
  const getBucket = async () => {
    const data: S3Bucket = await new SetBase(props.set).getBucket();

    metrics.value.size = beautifyStorageUnit(data.size || 0);
    metrics.value.count = beautifyFloatNum(data.objectsCount, 0);
    metrics.value.capacity = props.set?.config?.capacity || '0';
    metrics.value.progress =
      (sizeOfStorage(metrics.value.size) / sizeOfStorage(props.set?.config?.capacity || '0')) * 100;
    key.value = randomString(6);
  };

  const traffic = ref<any>(0);
  const request = ref<any>(0);
  const getBucketMetrics = async () => {
    const trafficMetrics = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: PAI_STORAGE_TRAFFIC.replaceAll('$1', props.set?.status?.bucket).replaceAll('%', ''),
      noprocessing: true,
    });
    trafficMetrics.forEach((v) => {
      traffic.value = v.value[1];
    });
    const requestMetrics: Vector[] = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: PAI_STORAGE_REQUEST.replaceAll('$1', props.set?.status?.bucket).replaceAll('%', ''),
      noprocessing: true,
    });
    requestMetrics.forEach((v) => {
      request.value = v.value[1];
    });
  };

  watch(
    () => props.set,
    async (newVal) => {
      if (newVal && newVal.name) {
        getBucket();
        getBucketMetrics();
      }
    },
    { deep: true, immediate: true },
  );
</script>
