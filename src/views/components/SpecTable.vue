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
  <v-data-table
    v-model="selected"
    class="px-4 pt-4 rounded table"
    dense
    disable-sort
    :footer-props="{
      'items-per-page-options': [3, 5],
      'items-per-page-text': i18nLocal.t('tip.per_page'),
    }"
    :headers="headers"
    item-key="name"
    :items="filterInstanceItems"
    :items-per-page="5"
    :no-data-text="i18n.t('data.no_data')"
    :no-results-text="i18n.t('data.no_data')"
    show-select
    single-select
    @item-selected="instanceSelected"
  >
    <template #top>
      <v-tabs v-model="tab" class="rounded-t mb-2" height="30">
        <v-tab v-for="item in tabItems" :key="item.value">
          {{ item.text }}
        </v-tab>
      </v-tabs>
    </template>
    <template #item.cpu="{ item }">
      {{ getSkuInfo(item, 'cpu').resourceQuantity }}
    </template>
    <template #item.cpuMode="{ item }">
      {{ getSkuInfo(item, 'cpu').name }}
    </template>
    <template #item.gpu="{ item }">
      {{ getSkuInfo(item, 'gpu').resourceQuantity }}
    </template>
    <template #item.gpuMode="{ item }">
      {{ getSkuInfo(item, 'gpu').name }}
    </template>
  </v-data-table>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { ComputedRef, computed, ref, watch } from 'vue';

  import { Instance, SkuResource } from '../../api/instance';
  import { Job } from '../../api/job';
  import { useI18n } from './i18n';

  const props = withDefaults(
    defineProps<{
      job: Job;
      value: string;
    }>(),
    {
      job: void 0,
      value: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tab.single'), value: 'single' },
    { text: i18nLocal.t('tab.multi'), value: 'multi' },
  ];

  const selected = ref([]);
  const instanceItems = ref([]);
  const headers = [
    { text: i18nLocal.t('table.instance_spec'), align: 'start', value: 'name' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu' },
    { text: i18nLocal.t('table.cpu_spec'), value: 'cpuMode' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu' },
    { text: i18nLocal.t('table.gpu_spec'), value: 'gpuMode' },
  ];

  const filterInstanceItems: ComputedRef<Instance[]> = computed(() => {
    return instanceItems.value.filter((ins) => {
      if (tab.value === 0) {
        return getSkuInfo(ins, 'gpu').resourceQuantity === '1';
      } else {
        return getSkuInfo(ins, 'gpu').resourceQuantity > '1';
      }
    });
  });
  const getInstanceList = async () => {
    const data = await new Instance({ region: props.job.region }).getInstanceInfoList();
    instanceItems.value = data;

    const instance = instanceItems.value.find((item) => item.name === props.value);
    selected.value = [instance];
    if (getSkuInfo(instance, 'gpu').resourceQuantity > '1') {
      tab.value = 1;
    }
  };

  const emit = defineEmits(['input', 'change']);
  const instanceSelected = (selected: { item: Instance; value: boolean }): void => {
    emit('input', selected.value ? selected.item.name : '');
    emit('change', selected.value ? selected.item.name : '');
  };

  const getSkuInfo = (item: Instance, type: string): SkuResource => {
    const resource = item?.resources?.find((r) => {
      return r.resourceName.indexOf(type) > -1;
    });
    return new SkuResource(resource);
  };

  watch(
    () => props.job.region,
    (newValue) => {
      if (newValue) {
        getInstanceList();
      }
    },
    {
      immediate: true,
      deep: true,
    },
  );
</script>

<style lang="scss" scoped>
  .table {
    border: 2px solid var(--primary-color);
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 30px;
  }

  .model {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 80px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 6px;
      right: 0;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }
</style>
