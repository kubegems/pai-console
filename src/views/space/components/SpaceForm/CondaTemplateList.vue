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
  <v-card class="mt-4 mx-2" outlined>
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
      :items="templateItems"
      :items-per-page="10"
      :no-data-text="i18n.t('data.no_data')"
      :no-results-text="i18n.t('data.no_data')"
      show-select
      single-select
      @item-selected="templateSelected"
    >
      <template #item.name="{ item }">
        {{ item.name }}
      </template>
      <template #item.version="{ item }">
        {{ getVersion(item) }}
      </template>
      <template #item.requires="{ item }">
        <Collapse :chips="getConvertRequireItems(item)" icon="logos:python" />
      </template>
      <template #item.size="{ item }">
        {{ beautifyStorageUnit(parseFloat(item.status.size || '0')) }}
      </template>
      <template #item.objects="{ item }">
        {{ beautifyFloatNum(parseInt(item.status.objectsCount || '0'), 0) }}
      </template>
    </v-data-table>
  </v-card>
</template>

<script lang="ts" setup>
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_CONDA_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import { beautifyFloatNum, beautifyStorageUnit } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import { computed, onMounted, ref, watch } from 'vue';

  import { Conda } from '../../../../api/conda';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import Collapse from '../Collapse.vue';

  const props = withDefaults(
    defineProps<{
      value: Workspace | Conda;
    }>(),
    {
      value: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const selected = ref<Conda[]>([]);
  const templateItems = ref<Conda[]>([]);
  const headers = computed(() => {
    return [
      { text: i18nLocal.t('table.name'), value: 'name' },
      { text: i18nLocal.t('table.version'), value: 'version' },
      { text: i18nLocal.t('table.requires'), value: 'requires' },
      { text: i18nLocal.t('table.size'), value: 'size' },
      { text: i18nLocal.t('table.objects'), value: 'objects' },
    ];
  });

  const getTemplateList = async () => {
    const labelSelector: any = stringifySelector({
      matchExpressions: [
        {
          key: PAI_CONDA_CATALOG_KEY,
          operator: 'in',
          values: ['condatemplate'],
        },
      ],
    });
    const data = await new Conda({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getPublicCondaList({
      page: 1,
      size: 1000,
      noprocessing: true,
      'label-selector': labelSelector,
    });
    templateItems.value = convertResponse2List<Conda>(data);
  };

  const getVersion = (item: Conda) => {
    return item.downloaders?.[0]?.config?.version || '-';
  };

  const getConvertRequireItems = (item: Conda) => {
    try {
      const download = item.downloaders.find((d) => {
        return d.kind === 'PythonEnv';
      });
      if (!download) return {};
      const requires: any = {};
      const packages = download.config.requires?.split(new RegExp(';|\n', 'g'));
      packages?.forEach((pkg) => {
        const [name, version] = pkg?.split(new RegExp('==|>=', 'g'));
        if (name) requires[name] = version || 'latest';
      });
      return requires;
    } catch (error) {
      console.error(error);
      return {};
    }
  };

  watch(
    () => props.value,
    (newValue) => {
      if (newValue) {
        const conda = templateItems.value.find((item) => item.name === props.value.name);
        selected.value = [conda];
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
  const templateSelected = (selected: { item: Conda; value: boolean }): void => {
    emit('input', selected.value ? selected.item : '');
    emit('change', selected.value ? selected.item : '');
  };

  onMounted(() => {
    getTemplateList();
  });
</script>

<style lang="scss" scoped>
  .table {
    &__gpu {
      line-height: 32px;
    }

    &__cpu {
      line-height: 32px;
    }
  }

  .table .v-data-table__wrapper {
    max-height: 240px;
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 30px;
  }

  .filter {
    &__label {
      line-height: 70px;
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

  .select {
    float: left;
    width: 200px;
    height: 70px;
    border-radius: 10px;
    cursor: pointer;
    margin-right: 12px;
    position: relative;

    &__title {
      text-align: center;
      height: 30px;
      line-height: 30px;
      font-weight: 500;
    }

    &__icon {
      position: absolute;
      top: 2px;
      right: 2px;
    }

    &__item {
      width: 120px;
      &__content {
        line-height: 29px;
      }
    }
  }
</style>

<style>
  .field__search input {
    padding: 0 !important;
  }

  .table td {
    font-size: 0.85rem !important;
  }
</style>
