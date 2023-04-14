<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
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
      :load-children="loadGpuInstance"
      :open.sync="state.open"
      open-on-click
      return-object
      rounded
      :search="state.search"
      transition
    >
      <template #prepend="{ item }">
        <v-icon v-if="item.type === 'project'" color="primary" left small> mdi-view-dashboard </v-icon>

        <v-icon v-else color="primary" left small> mdi-cloud </v-icon>
      </template>
      <template #label="{ item }">
        <span class="text-body-2">{{ item.name }}</span>
      </template>
    </v-treeview>
  </div>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue';
  // import { useQuery } from '@kubegems/extension/router';

  const props = withDefaults(
    defineProps<{
      value: any;
    }>(),
    {
      value: undefined,
    },
  );

  // const query = useQuery();

  const state = reactive({
    active: [],
    open: [],
    search: '',
  });

  const treeItems = ref([]);

  const loadGpuInstance = () => {
    return;
  };

  const emit = defineEmits(['input', 'change']);
  const activeChanged = (value) => {
    const v = value[0];
    emit('input', v);
    emit('change', v);
  };

  // const defaultActiveByQuery = () => {
  //   const { env, proj } = query.value;
  //   let projItem = void 0;
  //   if (proj) {
  //     projItem = treeItems.value.find((item) => item.name === proj);
  //     projItem && 0;
  //   }
  //   state.open = projItem ? [projItem] : [];
  //   state.active = env
  //     ? [
  //         {
  //           type: 'environment',
  //           treeId: `env-${env}`,
  //         },
  //       ]
  //     : [];
  // };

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
