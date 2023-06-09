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
    <Breadcrumb sync-status @setOnline="setOnline">
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn v-if="!state.online" class="primary--text" small text @click="refreshModel">
            <v-icon left small>mdi-refresh</v-icon>
            {{ i18n.t('operate.refresh') }}
          </v-btn>
          <v-btn class="primary--text" small text @click="returnModel">
            <v-icon left small>mdi-reply</v-icon>
            {{ i18n.t('operate.return') }}
          </v-btn>
        </v-flex>
      </template>
    </Breadcrumb>
    <v-row class="mt-0">
      <v-col class="pt-0" cols="3">
        <ModelInfo :item="aiModel" @refresh="refresh" @selcetVersion="selcetVersion" />
      </v-col>
      <v-col class="pt-0" cols="9">
        <v-card flat>
          <v-card-text>
            <v-tabs v-model="state.tab" height="30">
              <v-tab v-for="item in tabItems" :key="item.tab">
                {{ item.text }}
              </v-tab>
            </v-tabs>
          </v-card-text>
        </v-card>
        <component :is="tabItems[state.tab].value" :ref="tabItems[state.tab].tab" :item="aiModel" @refresh="refresh" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useRouter } from '@kubegems/extension/proxy';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { nextTick, onMounted, reactive, ref, watch } from 'vue';

  import { AIModel } from '../../api/model';
  import Breadcrumb from './components/Breadcrumb.vue';
  import Comment from './components/detail_tabs/Comment/index.vue';
  import Description from './components/detail_tabs/Description/index.vue';
  import Files from './components/detail_tabs/Files.vue';
  import ModelInfo from './components/ModelInfo/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const router = useRouter();
  const store = useStore();
  const query = useQuery();
  const routeParams = useParams();

  const tabMap = {
    description: 0,
    files: 1,
    comment: 2,
    runtime: 3,
    certificate: 4,
  };
  const tabItems = [
    { text: i18nLocal.t('tab.description'), value: Description, tab: 'description' },
    { text: i18nLocal.t('tab.files'), value: Files, tab: 'files' },
    { text: i18nLocal.t('tab.comment'), value: Comment, tab: 'comment' },
  ];

  const state = reactive({
    tab: tabMap[query.value.tab] || 0,
    online: true,
  });
  watch(
    () => state.tab,
    () => {
      router.replace({
        params: { ...routeParams.value },
        query: { ...query.value, tab: tabItems[state.tab].tab },
      });
    },
  );

  const aiModel = ref<AIModel>(undefined);
  const getModelDetail = async (): Promise<void> => {
    const data = await new AIModel({ name: routeParams.value.name }).getModel(query.value.registry);
    const ratingData = await new AIModel({
      source: query.value.registry,
      name: routeParams.value.name,
    }).getModelRateInfo();
    aiModel.value = new AIModel({ ...data, rating: { ...ratingData } });
  };

  onMounted(() => {
    nextTick(() => {
      getModelDetail();
    });
  });

  const refresh = (): void => {
    getModelDetail();
  };

  const returnModel = (): void => {
    if (query.value.from === 'list') {
      router.push({
        name: 'pai-model-list',
        params: { ...routeParams.value, registry: query.value.registry },
        query: { registry: query.value.registry },
      });
    } else {
      router.push({
        name: 'pai-catalog',
        params: { ...routeParams.value, registry: query.value.registry },
        query: { registry: query.value.registry },
      });
    }
  };

  const version = ref<string>('');
  const selcetVersion = (ver: string): void => {
    version.value = ver;
  };
  watch(
    () => version,
    (newValue) => {
      if (!newValue) return;
      aiModel.value = { ...aiModel.value, v: newValue };
    },
    { immediate: true, deep: true },
  );

  const refreshModel = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.refresh'),
      content: {
        text: `${i18n.t('operate.refresh')} ${routeParams.value.name}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        await new AIModel({ source: query.value.registry, name: routeParams.value.name }).syncModel();
        getModelDetail();
      },
    });
  };

  const setOnline = (online: boolean): void => {
    state.online = online;
  };
</script>
