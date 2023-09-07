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
    <v-row class="mt-0">
      <v-col class="pt-0" cols="3">
        <ModelInfo :item="repository" @refresh="refresh" @selcetVersion="selcetVersion" />
      </v-col>
      <v-col class="pt-0" cols="9">
        <v-card flat>
          <v-card-text>
            <v-tabs v-model="state.tab" height="30">
              <v-tab v-for="item in tabItems" :key="item.tab">
                {{ item.text }}
              </v-tab>
              <v-flex class="kubegems__full-right">
                <v-btn class="primary--text" small text @click="returnIndex">
                  <v-icon left small>mdi-reply</v-icon>
                  {{ i18n.t('operate.return') }}
                </v-btn>
              </v-flex>
            </v-tabs>
          </v-card-text>
        </v-card>
        <component
          :is="tabItems[state.tab].value"
          :ref="tabItems[state.tab].tab"
          :item="repository"
          @refresh="refresh"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useRouter } from '@kubegems/extension/proxy';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { HubRepository } from '../../api/hub';
  import Comment from './components/detail_tabs/Comment/index.vue';
  import Description from './components/detail_tabs/Description/index.vue';
  import Files from './components/detail_tabs/Files.vue';
  import ModelInfo from './components/ModelInfo/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const router = useRouter();
  const query = useQuery();
  const routeParams = useParams();
  const i18n = useGlobalI18n();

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

  const repository = ref<HubRepository>(void 0);
  const getRepositoryDetail = async (): Promise<void> => {
    const data = await new HubRepository({ name: query.value.repository }).getRepository(query.value.project);
    const ratingData = await new HubRepository({
      name: query.value.repository,
    }).getRate(query.value.project);
    repository.value = new HubRepository({ ...data, rating: { ...ratingData } });
  };

  onMounted(() => {
    getRepositoryDetail();
  });

  const refresh = (): void => {
    getRepositoryDetail();
  };

  const version = ref<string>('');
  const selcetVersion = (ver: string): void => {
    version.value = ver;
  };
  watch(
    () => version.value,
    (newValue) => {
      if (!newValue) return;
      router.replace({
        params: { ...routeParams.value },
        query: { ...query.value, manifest: newValue },
      });
    },
    { immediate: true, deep: true },
  );

  const returnIndex = (): void => {
    router.push({
      name: 'pai-model-list',
      params: { ...routeParams.value, registry: query.value.project },
      query: { registry: query.value.project },
    });
  };
</script>
