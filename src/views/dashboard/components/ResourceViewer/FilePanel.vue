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
  <BasePanel v-model="state.panel" icon="mdi-format-list-text" :title="title" :width="`50%`" @dispose="dispose">
    <template #header>
      <span class="ml-3 text-subtitle-2 white--text" />
    </template>
    <template #content>
      <v-card flat :max-height="height" :style="{ overflow: 'auto' }">
        <v-simple-table class="mx-2 pa-2 pb-3">
          <template #default>
            <thead>
              <tr>
                <th class="text-left">{{ i18nLocal.t('table.bucket') }}</th>
                <th class="text-left">{{ i18nLocal.t('table.type') }}</th>
                <th class="text-left">{{ i18nLocal.t('table.files') }}</th>
                <th class="text-left"> {{ i18nLocal.t('table.creator') }} </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in setItems" :key="index">
                <td>{{ item.metric.bucket || '' }}</td>
                <td>{{ item.metric.storageset_kind || '-' }}</td>
                <td>{{ parseInt(item.value[1].toString()).toLocaleString() || 0 }}</td>
                <td>{{ item.metric.user || '-' }}</td>
              </tr>
            </tbody>
          </template>
        </v-simple-table>
      </v-card>
    </template>
  </BasePanel>
</template>

<script lang="ts" setup>
  import { Vector } from '@kubegems/api/typed/prometheus';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_SET_PROMQL } from '@kubegems/libs/constants/prometheus';
  import { ComputedRef, computed, reactive, ref } from 'vue';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    panel: false,
    type: '',
  });

  const height: ComputedRef<number> = computed(() => {
    return (window.innerHeight - 64) / store.state.Scale - 1;
  });

  const titleMap = {
    modelset: i18nLocal.t('tip.modelset'),
    dataset: i18nLocal.t('tip.dataset'),
    workspace: i18nLocal.t('tip.workspace'),
    output: i18nLocal.t('tip.output'),
    codeset: i18nLocal.t('tip.codeset'),
  };

  const title = computed(() => {
    return `${store.getters.Tenant().TenantName} ${titleMap[state.type]}`;
  });

  const open = (): void => {
    state.panel = true;
  };
  const init = (type: string): void => {
    state.type = type;
    getSetList();
  };
  defineExpose({
    open,
    init,
  });

  const setItems = ref<Vector[]>([]);
  const getSetList = async (): Promise<void> => {
    const query = PAI_SET_PROMQL.replaceAll('$1', store.getters.Tenant().TenantName).replaceAll(
      '$2',
      state.type === 'all' ? 'workspace|modelset|dataset' : state.type,
    );
    setItems.value = await new Vector().getVector(store.getters.Region().ClusterName, {
      query: query,
      noprocessing: true,
    });
  };

  const dispose = () => {
    state.panel = false;
    setItems.value = [];
  };
</script>
