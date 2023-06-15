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
    <Breadcrumb sync-status @setOnline="setOnline" @updateModelCount="updateModelCount">
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn class="primary--text" small text @click="returnModelPage">
            <v-icon left small>mdi-reply</v-icon>
            {{ i18n.t('operate.return') }}
          </v-btn>
        </v-flex>
      </template>
    </Breadcrumb>

    <v-row class="mt-0">
      <v-col class="pt-0" cols="3">
        <ModelFilter
          :kind="tabItems[tab].value"
          :model-count="state.modelCount"
          :registry="routeParams.registry"
          @filter="filter"
          @search="search"
        />
      </v-col>
      <v-col class="pt-0" cols="9">
        <v-card class="mb-3">
          <v-card-text class="pa-3">
            <v-tabs v-model="tab" class="rounded-t" height="30">
              <v-tab v-for="item in tabItems" :key="item.value">
                <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
                {{ item.text }}
              </v-tab>
            </v-tabs>
          </v-card-text>
        </v-card>
        <ModelCard ref="card" :kind="tabItems[tab].value" :online="state.online" :registry="routeParams.registry" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useRouter } from '@kubegems/extension/router';
  import { reactive, ref } from 'vue';

  import Breadcrumb from './components/Breadcrumb.vue';
  import ModelCard from './components/ModelCard/index.vue';
  import ModelFilter from './components/ModelFilter/index.vue';
  import { useI18n } from './i18n';

  const routeParams = useParams();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const router = useRouter();

  const state = reactive({
    modelCount: 0,
    online: true,
  });

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tip.modelset'), value: 'models', icon: 'mdi:cube' },
    { text: i18nLocal.t('tip.dataset'), value: 'datasets', icon: 'mdi:database' },
  ];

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

  const returnModelPage = (): void => {
    router.push({ name: 'pai-catalog', params: { ...routeParams.value } });
  };
</script>
