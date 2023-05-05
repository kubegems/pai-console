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
    <v-text-field
      v-model="state.search"
      class="search"
      clearable
      dense
      flat
      hide-details
      :label="$root.$t('query')"
      prepend-inner-icon="mdi-magnify"
      solo
    />
    <v-treeview
      activatable
      :active.sync="state.active"
      color="primary"
      dense
      expand-icon="mdi-chevron-down"
      item-key="treeId"
      :items="treeItems"
      :load-children="loadGpuInstanceTree"
      :open.sync="state.open"
      open-on-click
      return-object
      rounded
      :search="state.search"
      transition
    >
      <template #prepend="{ item }">
        <v-icon v-if="item.type === 'region'" color="primary" left small> mdi-map-marker-radius </v-icon>

        <v-icon v-else color="primary" left small> mdi-cloud </v-icon>
      </template>
      <template #label="{ item }">
        <span class="text-body-2">{{ item.name }}</span>
      </template>
    </v-treeview>
  </div>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Region } from '../../../api/region';

  const props = withDefaults(
    defineProps<{
      value: any;
    }>(),
    {
      value: undefined,
    },
  );

  const query = useQuery();
  const state = reactive({
    active: [],
    open: [],
    search: '',
  });

  const treeItems = ref([]);
  const getRegionList = async (): Promise<void> => {
    const data = await new Region().getRegionList({ noprocessing: true });
    treeItems.value = data.map((item) => ({
      type: 'region',
      treeId: `region-${item.name}`,
      id: item.name,
      name: item.name,
      children: [],
    }));
    defaultActiveByQuery();
  };

  onMounted(() => {
    getRegionList();
  });

  const loadGpuInstanceTree = async (): Promise<void> => {
    return;
  };

  const emit = defineEmits(['input', 'change']);
  const activeChanged = (value) => {
    const v = value[0];
    emit('input', v);
    emit('change', v);
  };

  const defaultActiveByQuery = () => {
    const { env, proj } = query.value;
    let projItem = void 0;
    if (proj) {
      projItem = treeItems.value.find((item) => item.name === proj);
      projItem && 0;
    }
    state.open = projItem ? [projItem] : [];
    state.active = env
      ? [
          {
            type: 'environment',
            treeId: `env-${env}`,
          },
        ]
      : [];
  };

  watch(
    () => props.value,
    (newValue) => {
      if (state.active !== newValue) {
        state.active = newValue ? [newValue] : [];
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  watch(
    () => state.active,
    (newValue) => {
      if (props.value !== newValue[0]) {
        activeChanged(newValue);
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>

<style lang="scss" scoped>
  .search {
    padding-top: 6px;
    margin-bottom: 8px;
  }
</style>
