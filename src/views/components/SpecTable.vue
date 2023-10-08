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
    :footer-props="{
      'items-per-page-options': [10, 20],
      'items-per-page-text': i18nLocal.t('tip.per_page'),
    }"
    :headers="headers"
    item-key="name"
    :items="filterInstanceItems"
    :items-per-page="10"
    :no-data-text="i18n.t('data.no_data')"
    :no-results-text="i18n.t('data.no_data')"
    show-select
    single-select
    :sort-by="['gpuMode']"
    @item-selected="instanceSelected"
  >
    <template #top>
      <div class="mb-1 kubegems__relative">
        <v-btn class="refresh" color="primary" icon small @click="refresh">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
        <div>
          <div class="float-left mr-2 filter__label text-body-2">{{ i18nLocal.t('tip.typed') }}</div>
          <v-chip-group v-model="typed" borderless color="primary">
            <v-chip v-for="(item, index) in typedItems" :key="index" label small>
              <!-- <v-icon color="primary" small>{{ item.icon }}</v-icon> -->
              {{ item.text }}
            </v-chip>
          </v-chip-group>
        </div>
        <div>
          <div class="float-left mr-2 filter__label text-body-2">{{ i18nLocal.t('tip.named') }}</div>
          <v-chip-group v-model="named" borderless color="primary">
            <v-chip v-for="(item, index) in namedItems" :key="index" label small>
              <BaseLogo class="mr-1" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
              {{ item.text }}
            </v-chip>
          </v-chip-group>
        </div>
      </div>
    </template>
    <template #item.name="{ item }">
      {{ item.name }}
      <div v-if="!item.onSale">
        <v-chip class="lighten-1" color="orange" label x-small>{{ i18nLocal.t('tip.soldout') }}</v-chip>
      </div>
    </template>
    <template #item.cpu="{ item }"> {{ item.cpu }} vCPU </template>
    <!-- <template #item.cpuMode="{ item }">
      {{ getSkuInfo(item, 'cpu').name ? getSkuInfo(item, 'cpu').name.replaceAll('-', ' ') : '-' }}
    </template> -->
    <template #item.memory="{ item }">
      {{ getSkuInfo(item, 'memory').resourceQuantity || '-' }}
    </template>
    <template #item.gpuMemory="{ item }">
      {{ item.gpuMemory }}
    </template>
    <template #item.gpuMode="{ item }">
      {{ getGpuInfo(item) }}
    </template>
    <template #item.price="{ item }">
      <span class="orange--text"> ¥ {{ item.config.price }} </span>
    </template>
  </v-data-table>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { beautifyStorageUnit, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { ComputedRef, computed, onMounted, ref, watch } from 'vue';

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
  const store = useStore();

  const typed = ref(void 0);
  // const typedItems = [
  //   { text: i18nLocal.t('tab.single'), icon: 'mdi-numeric-1-circle' },
  //   { text: i18nLocal.t('tab.multi'), icon: 'mdi-cards' },
  // ];
  const typedItems = [
    { text: 'CPU', icon: 'mdi-numeric-1-circle' },
    { text: 'GPU', icon: 'mdi-cards' },
  ];

  const named = ref(void 0);
  const namedItems = [
    { text: `GTX ${i18nLocal.t('tip.serie')}`, value: 'G.', icon: 'nvidia_geforce' },
    { text: `Telsa P${i18nLocal.t('tip.serie')}`, value: 'T.P', icon: 'nvidia_tesla' },
    { text: `Telsa A${i18nLocal.t('tip.serie')}`, value: 'T.A', icon: 'nvidia_tesla' },
    { text: `Telsa T${i18nLocal.t('tip.serie')}`, value: 'T.T', icon: 'nvidia_tesla' },
  ];

  const selected = ref([]);
  const instanceItems = ref([]);
  const headers = [
    { text: i18nLocal.t('table.instance_spec'), align: 'start', value: 'name', width: '160' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', width: '90' },
    { text: i18nLocal.t('table.memory'), value: 'memory' },
    { text: i18nLocal.t('table.gpu_memory'), value: 'gpuMemory' },
    { text: i18nLocal.t('table.gpu_spec'), value: 'gpuMode' },
    { text: i18nLocal.t('table.cpu_spec'), value: 'cpuMode' },
    { text: i18nLocal.t('table.price'), value: 'price' },
  ];

  const filterInstanceItems: ComputedRef<Instance[]> = computed(() => {
    return instanceItems.value.filter((ins) => {
      let [typedResult, namedResult] = [true, true];
      if (typed.value >= -1) {
        const hasGpu = Boolean(getSkuInfo(ins, 'gpu')?.resourceQuantity);
        typedResult = typed.value === 0 ? !hasGpu : hasGpu;
      }
      if (named.value >= 0) {
        namedResult = ins?.name?.indexOf(namedItems[named.value].value) > -1;
      }
      return typedResult && namedResult;
    });
  });
  const getInstanceList = async () => {
    const data = await new Instance({
      region: props.job.region || store.getters.Region().RegionName,
    }).getInstanceInfoList();
    data.sort((a, b) => {
      return (a.name as any) - (b.name as any);
    });
    const _data = data.map((d) => {
      const cpu = getSkuInfo(d, 'cpu').resourceQuantity;
      const memory = sizeOfStorage(getSkuInfo(d, 'memory').resourceQuantity || '0');
      const gpuMode = getSkuInfo(d, 'gpu').resourceQuantity;
      const gpuMemory = getSkuInfo(d, 'volcano.sh/vgpu-memory')?.resourceQuantity
        ? beautifyStorageUnit(
            parseInt(getSkuInfo(d, 'volcano.sh/vgpu-memory')?.resourceQuantity || '0') * 1024 * 1024,
            0,
          )
        : '-';
      const cpuMode = getSkuInfo(d, 'cpu')?.name?.replaceAll('-', ' ') || '-';
      const price = d.config.price;
      return {
        ...d,
        cpu,
        memory,
        gpuMode,
        gpuMemory,
        cpuMode,
        price,
      };
    });
    instanceItems.value = _data;

    const instance = instanceItems.value.find((item) => item.name === props.value);
    selected.value = [instance];
  };

  watch(
    () => props.value,
    (newValue) => {
      if (newValue) {
        const instance = instanceItems.value.find((item) => item.name === props.value);
        selected.value = [instance];
      } else {
        selected.value = [];
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const emit = defineEmits(['input', 'change']);
  const instanceSelected = (selected: { item: Instance; value: boolean }): void => {
    emit('input', selected.value ? selected.item.name : '');
    emit('change', selected.value ? selected.item.name : '');
  };

  const getSkuInfo = (item: Instance, type: string): SkuResource => {
    const resource = item?.resources?.find((r) => {
      return r.resourceName?.indexOf(type) > -1;
    });
    return new SkuResource(resource);
  };

  const getGpuInfo = (item: Instance): SkuResource => {
    const _gpu = getSkuInfo(item, 'gpu');

    if (!_gpu.name) return '-';
    if (_gpu.resourceName.indexOf('volcano.sh') > -1) return _gpu.name.replaceAll('-', ' ');
    return `${_gpu.name.replaceAll('-', ' ')}  × ${_gpu.resourceQuantity}`;
  };

  onMounted(() => {
    getInstanceList();
  });

  const refresh = () => {
    getInstanceList();
  };
</script>

<style lang="scss" scoped>
  .table {
    border: 2px solid var(--primary-color);
  }

  .table .v-data-table__wrapper {
    max-height: 240px;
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

  .filter {
    &__label {
      line-height: 39px;
    }
  }

  tbody tr {
    color: grey;
  }

  .refresh {
    position: absolute;
    right: 0;
    top: 10px;
    z-index: 99;
  }
</style>
