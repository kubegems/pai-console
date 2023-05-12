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
      'items-per-page-options': [5, 10],
      'items-per-page-text': i18nLocal.t('tip.per_page'),
    }"
    :headers="headers"
    item-key="name"
    :items="filterInstanceItems"
    :items-per-page="5"
    :no-data-text="i18n.t('data.no_data')"
    :no-results-text="i18n.t('data.no_data')"
    selectable-key="onSale"
    show-select
    single-select
    @item-selected="instanceSelected"
  >
    <template #top>
      <div class="mb-1">
        <div class="mb-2">
          <div class="float-left mr-2 filter__label text-body-2">{{ i18nLocal.t('tip.typed') }}</div>
          <v-btn-toggle v-model="typed" borderless color="primary">
            <v-btn v-for="(item, index) in typedItems" :key="index" small>
              <v-icon color="primary" small>{{ item.icon }}</v-icon>
              {{ item.text }}
            </v-btn>
          </v-btn-toggle>
        </div>
        <div class="mb-2">
          <div class="float-left mr-2 filter__label text-body-2">{{ i18nLocal.t('tip.named') }}</div>
          <v-btn-toggle v-model="named" borderless color="primary">
            <v-btn v-for="(item, index) in namedItems" :key="index" small>
              <BaseLogo class="mr-1" :icon-name="item.icon" :mt="1" :width="20" />
              {{ item.text }}
            </v-btn>
          </v-btn-toggle>
        </div>
      </div>
    </template>
    <template #item.name="{ item }">
      <template v-if="!item.onSale">
        <v-menu :close-delay="200" nudge-right="17px" nudge-top="-9px" open-on-hover top>
          <template #activator="{ on }">
            <v-icon color="error" small v-on="on"> mdi-cart-off </v-icon>
          </template>
          <v-card>
            <v-card-text class="pa-2 text-caption"> {{ i18nLocal.t('tip.soldout') }} </v-card-text>
          </v-card>
        </v-menu>
      </template>
      {{ item.name }}
    </template>
    <template #item.cpu="{ item }">
      {{ getSkuInfo(item, 'cpu').resourceQuantity }}
    </template>
    <template #item.cpuMode="{ item }">
      {{ getSkuInfo(item, 'cpu').name ? getSkuInfo(item, 'cpu').name.replaceAll('-', ' ') : '-' }}
    </template>
    <template #item.memory="{ item }">
      {{ getSkuInfo(item, 'memory').resourceQuantity }}
    </template>
    <template #item.gpu="{ item }">
      {{ getSkuInfo(item, 'gpu').resourceQuantity }}
    </template>
    <template #item.gpuMode="{ item }">
      {{ getSkuInfo(item, 'gpu').name ? getSkuInfo(item, 'gpu').name.replaceAll('-', ' ') : '-' }}
    </template>
    <template #item.flops="{ item }">
      {{ item.config.flops }}
    </template>
    <template #item.price="{ item }">
      <span class="orange--text"> ¥ {{ item.config.price }} </span>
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

  const typed = ref(0);
  const typedItems = [
    { text: i18nLocal.t('tab.single'), icon: 'mdi-numeric-1-circle' },
    { text: i18nLocal.t('tab.multi'), icon: 'mdi-cards' },
  ];

  const named = ref(void 0);
  const namedItems = [
    { text: `10${i18nLocal.t('tip.serie')}`, value: 'G.1M', icon: 'nvidia_geforce' },
    { text: `20${i18nLocal.t('tip.serie')}`, value: 'G.2M', icon: 'nvidia_geforce' },
    { text: `30${i18nLocal.t('tip.serie')}`, value: 'G.3M', icon: 'nvidia_geforce' },
    { text: `40${i18nLocal.t('tip.serie')}`, value: 'G.4M', icon: 'nvidia_geforce' },
    { text: `Telsa P${i18nLocal.t('tip.serie')}`, value: 'T.P', icon: 'nvidia_tesla' },
    { text: `Telsa A${i18nLocal.t('tip.serie')}`, value: 'T.A', icon: 'nvidia_tesla' },
    { text: `Telsa T${i18nLocal.t('tip.serie')}`, value: 'T.T', icon: 'nvidia_tesla' },
  ];

  const selected = ref([]);
  const instanceItems = ref([]);
  const headers = [
    { text: i18nLocal.t('table.instance_spec'), align: 'start', value: 'name', width: '160' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu' },
    { text: i18nLocal.t('table.cpu_spec'), value: 'cpuMode' },
    { text: i18nLocal.t('table.memory'), value: 'memory' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu' },
    { text: i18nLocal.t('table.gpu_spec'), value: 'gpuMode' },
    { text: i18nLocal.t('table.flops'), value: 'flops' },
    { text: i18nLocal.t('table.price'), value: 'price' },
  ];

  const filterInstanceItems: ComputedRef<Instance[]> = computed(() => {
    return instanceItems.value.filter((ins) => {
      let [typedResult, namedResult] = [true, true];
      if (typed.value >= -1) {
        if (typed.value === 0) {
          typedResult = getSkuInfo(ins, 'gpu')?.resourceQuantity === '1';
        } else if (typed.value === 1) {
          typedResult = getSkuInfo(ins, 'gpu')?.resourceQuantity > '1';
        }
      }
      if (named.value >= 0) {
        namedResult = ins?.name?.indexOf(namedItems[named.value].value) > -1;
      }
      return typedResult && namedResult;
    });
  });
  const getInstanceList = async () => {
    const data = await new Instance({ region: props.job.region }).getInstanceInfoList();
    instanceItems.value = data;

    const instance = instanceItems.value.find((item) => item.name === props.value);
    selected.value = [instance];
    if (getSkuInfo(instance, 'gpu').resourceQuantity > '1') {
      typed.value = 1;
    }
  };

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
      line-height: 28px;
    }
  }
</style>
