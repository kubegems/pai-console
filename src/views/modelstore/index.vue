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
  <v-container fluid>
    <Breadcrumb sync-status @setOnline="setOnline" @updateModelCount="updateModelCount" />

    <v-row class="mt-0">
      <v-col class="pt-0" cols="3">
        <ModelFilter
          :model-count="state.modelCount"
          :registry="routeParams.registry"
          @filter="filter"
          @search="search"
        />
      </v-col>
      <v-col class="pt-0" cols="9">
        <ModelCard ref="card" :online="state.online" :registry="routeParams.registry" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import { useParams } from '@kubegems/extension/router';
  import { reactive, ref } from 'vue';

  import Breadcrumb from './components/Breadcrumb.vue';
  import ModelCard from './components/ModelCard/index.vue';
  import ModelFilter from './components/ModelFilter/index.vue';

  const routeParams = useParams();

  const state = reactive({
    modelCount: 0,
    online: true,
  });

  const card = ref(null);
  const search = (search: string): void => {
    card.value.search(search);
  };

  const filter = (filter: { [key: string]: any }): void => {
    card.value.filter(filter);
  };

  const updateModelCount = (modelCount: number): void => {
    state.modelCount = modelCount;
  };

  const setOnline = (online: boolean): void => {
    state.online = online;
  };
</script>
