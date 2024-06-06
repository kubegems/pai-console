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
  <v-card class="pa-4 mt-3" outlined>
    <v-data-table
      disable-sort
      :headers="headers"
      hide-default-footer
      item-key="name"
      :items="pagination.items"
      :items-per-page="pagination.size"
      :no-data-text="i18n.t('data.no_data')"
      :page.sync="pagination.page"
    >
      <template #item.client="{ item }">
        <a class="text-subtitle-1 kubegems__inline_flex font-weight-medium" @click.stop="toMonitor(item)">
          {{ item.client }}
        </a>
      </template>
      <template #item.refenceJob="{ item }">{{ item.referenceJob }}</template>
      <template #item.type="{ item }">{{ item.type }}</template>
      <template #item.runtime="{ item }">{{ getLastDurationTime(item) }}</template>
    </v-data-table>

    <Monitor ref="monitor" />
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { formatDuring } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import Monitor from './Monitor.vue';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const headers = [
    { text: i18nLocal.t('table.client'), value: 'client', align: 'start' },
    { text: i18nLocal.t('table.related_task'), value: 'refenceJob', align: 'start' },
    { text: i18nLocal.t('table.type'), value: 'type', align: 'start' },
    { text: i18nLocal.t('table.run_time'), value: 'runtime', align: 'center' },
  ];

  let pagination: Pagination<any> = reactive<Pagination<any>>({
    page: 1,
    size: 100,
    items: [],
    pageCount: 0,
    search: '',
  });

  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        pagination.items = newValue.status.clients;
      }
    },
    { deep: true, immediate: true },
  );

  const getLastDurationTime = (item: any): string => {
    const s = new Date(item.runningTime);
    const e = new Date();
    return formatDuring((e as any) - (s as any));
  };

  const monitor = ref<any>(void 0);
  const toMonitor = (item: any) => {
    monitor.value.init(item);
    monitor.value.open();
  };
</script>
