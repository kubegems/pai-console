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
  <v-card>
    <v-card-text class="pa-0 pl-2 pb-2">
      <v-text-field
        v-model="search"
        class="mr-4 my-2 ml-2 pt-3 field"
        flat
        hide-details
        :label="i18nLocal.t('filter.model_name')"
        prepend-inner-icon="mdi-magnify"
        solo
        @keyup.enter="seareched"
      />
      <div class="mt-4">
        <FilterItems :tags="condition.task || []" title="Task" @search="filtered" />
      </div>
      <div class="mt-4">
        <FilterItems :tags="condition.tags || []" title="Tags" @search="filtered" />
      </div>
      <div class="mt-4">
        <FilterItems :tags="condition.license || []" title="License" @search="filtered" />
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import { onMounted, ref } from 'vue';

  import { HubIndex } from '../../../../api/hub';
  import { useI18n } from '../../i18n';
  import FilterItems from './FilterItems.vue';

  const i18nLocal = useI18n();
  const query = useQuery();
  const search = ref<string>('');

  const emit = defineEmits(['search', 'filter']);
  const seareched = () => {
    emit('search', search.value);
  };

  const filtered = (filter) => {
    emit('filter', filter);
  };

  const condition = ref<{ [key: string]: string[] }>({});
  const getSelectorFilterCondition = async () => {
    condition.value = await new HubIndex().getHubIndexSelector();
  };

  onMounted(() => {
    search.value = query.value.search || '';
    getSelectorFilterCondition();
  });
</script>

<style>
  .field .v-input__slot {
    background-color: #efefef !important;
    min-height: 42px !important;
  }
</style>
