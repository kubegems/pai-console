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
  <div class="mt-3">
    <v-row>
      <v-col class="mb-2" cols="3">
        <div :class="'text-decoration-none d-flex align-center justify-center text-center rounded pa-6 white'">
          <div :class="'lightprimary'">
            <v-icon color="primary" size="42">mdi-file</v-icon>
            <div
              :class="'text-subtitle-1 text-capitalize font-weight-medium mt-3 primary--text'"
              v-text="i18nLocal.t('tip.file_capacity')"
            />
            <h4 :class="'text-h6 mt-1 primary--text'"> {{ metrics.size || 0 }} / {{ metrics.capacity || 0 }} </h4>
            <div class="text-body-1 primary--text">
              {{ i18nLocal.t('tip.usage') }} {{ metrics.progress ? metrics.progress.toFixed(2) : 0 }}%
            </div>
          </div>
        </div>
      </v-col>
      <v-col class="pb-0" cols="3">
        <div :class="'text-decoration-none d-flex align-center justify-center text-center rounded pa-6 white pb-9'">
          <div :class="'lightwarning'">
            <v-icon color="primary" size="42">mdi-bucket</v-icon>
            <div
              :class="'text-subtitle-1 text-capitalize font-weight-medium mt-3 primary--text'"
              v-text="i18nLocal.t('tip.file_count')"
            />
            <h4 :key="key" :class="'text-h5 mt-4 primary--text'">
              {{ metrics.count || 0 }}
            </h4>
          </div>
        </div>
      </v-col>
      <v-col class="pb-0" cols="3">
        <div :class="'text-decoration-none d-flex align-center justify-center text-center rounded pa-6 white pb-9'">
          <div :class="'lightsecondary'">
            <v-icon color="primary" size="42">mdi-earth</v-icon>
            <div
              :class="'text-subtitle-1 text-capitalize font-weight-medium mt-3 primary--text'"
              v-text="i18nLocal.t('tip.traffic_one_day')"
            />
            <h4 :class="'text-h5 mt-4 primary--text'" v-text="beautifyStorageUnit(traffic)" />
          </div>
        </div>
      </v-col>
      <v-col class="pb-0" cols="3">
        <div :class="'text-decoration-none d-flex align-center justify-center text-center rounded pa-6 white pb-9'">
          <div :class="'lighterror'">
            <v-icon color="primary" size="42">mdi-network</v-icon>
            <div
              :class="'text-subtitle-1 text-capitalize font-weight-medium mt-3 primary--text'"
              v-text="i18nLocal.t('tip.request_one_day')"
            />
            <h4 :class="'text-h5 mt-4 primary--text'" v-text="request" />
          </div>
        </div>
      </v-col>
    </v-row>

    <v-card class="mt-1 pa-2" outlined>
      <BaseListItemForDetail :title="i18nLocal.t('tip.show_name')">
        <template #content>
          <div class="d-flex" :style="{ lineHeight: '28px' }">
            {{ set ? set.displayName : '' }}
            <v-btn class="ml-2" icon small @click.stop="updateShowName">
              <v-icon color="primary" size="20">mdi-pencil</v-icon>
            </v-btn>
          </div>
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.name')">
        <template #content>
          {{ set ? set.name : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.kind')">
        <template #content>
          {{ set ? set.kind : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.mount')">
        <template #content>
          <div class="d-flex" :style="{ lineHeight: '28px' }">
            {{ set ? set.annotations[`pai.${KUBEGEMS_GROUP}/default-mount-path`] : '' }}
            <v-btn class="ml-2" icon small @click.stop="updateMountPath">
              <v-icon color="primary" size="20">mdi-pencil</v-icon>
            </v-btn>
          </div>
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.size')">
        <template #content>
          <div class="d-flex" :style="{ lineHeight: '28px' }">
            {{ set ? set.config.capacity : '' }}
            <v-btn class="ml-2" icon small @click.stop="updateCapacity">
              <v-icon color="primary" size="20">mdi-pencil</v-icon>
            </v-btn>
          </div>
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.endpoint')">
        <template #content>
          {{ set ? set.status.host : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail title="Bucket">
        <template #content>
          {{ set ? set.status.bucket : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('table.creator')">
        <template #content>
          {{ set ? set.creator || '-' : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.last_update_at')">
        <template #content>
          {{ set ? moment(set.updatedAt).format('lll') : '' }}
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail :title="i18nLocal.t('tip.desc')">
        <template #content>
          {{ set ? set.description || '-' : '' }}
        </template>
      </BaseListItemForDetail>

      <div class="py-4 px-3">
        <v-btn color="primary" small text @click="toMinioDownloadPage">
          <v-icon color="primary" size="20">mdi-download</v-icon>
          {{ i18nLocal.t('tip.download_minio') }}
        </v-btn>
      </div>
    </v-card>

    <SizeForm ref="size" :kind="kind" :set="set" @refresh="refresh" />
    <MountPathForm ref="mountPath" :kind="kind" :set="set" @refresh="refresh" />
    <ShowNameForm ref="showName" :kind="kind" :set="set" @refresh="refresh" />
  </div>
</template>

<script lang="ts" setup>
  import { Vector } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';
  import { PAI_STORAGE_REQUEST_PROMQL, PAI_STORAGE_TRAFFIC_PROMQL } from '@kubegems/libs/constants/prometheus';
  import { beautifyFloatNum, beautifyStorageUnit, randomString, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { ref, watch } from 'vue';

  import { S3Bucket, SetBase } from '../../../api/base';
  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Workspace } from '../../../api/workspace';
  import { useI18n } from '../i18n';
  import MountPathForm from './MountPathForm.vue';
  import ShowNameForm from './ShowNameForm.vue';
  import SizeForm from './SizeForm.vue';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
      kind?: string;
    }>(),
    {
      set: void 0,
      kind: 'dataset',
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();

  const toMinioDownloadPage = () => {
    window.open(`https://min.io/docs/minio/linux/reference/minio-mc.html#id2`);
  };

  const metrics = ref<any>({});
  const key = ref('');
  const getBucket = async () => {
    const data: S3Bucket = await new SetBase(props.set).getBucket({ noprocessing: true });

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
      query: PAI_STORAGE_TRAFFIC_PROMQL.replaceAll('$1', props.set?.status?.bucket).replaceAll('%', ''),
      noprocessing: true,
    });
    trafficMetrics.forEach((v) => {
      traffic.value = v.value[1];
    });
    const requestMetrics: Vector[] = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: PAI_STORAGE_REQUEST_PROMQL.replaceAll('$1', props.set?.status?.bucket).replaceAll('%', ''),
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

  const emit = defineEmits(['refresh']);

  const refresh = () => {
    emit('refresh');
  };

  const size = ref<any>(void 0);
  const updateCapacity = () => {
    size.value.open();
  };

  const mountPath = ref<any>(void 0);
  const updateMountPath = () => {
    mountPath.value.open();
  };

  const showName = ref<any>(void 0);
  const updateShowName = () => {
    showName.value.open();
  };
</script>
