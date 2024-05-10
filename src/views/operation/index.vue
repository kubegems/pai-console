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
  <v-container fluid>
    <v-card class="mb-3 rounded" outlined>
      <v-card-text class="pa-3">
        <v-tabs
          v-model="tab"
          active-class="lightprimary primary--text"
          class="rounded-t"
          height="40"
          @change="tabChanged"
        >
          <v-tab v-for="item in tabItems" :key="item.tab">
            <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
            {{ item.text }}
          </v-tab>
          <v-spacer />
          <v-spacer />

          <div class="kubegems__full-right d-flex">
            <BaseFilterNew :default="filters[0]" :filters="filters" :width="500" />
            <div class="d-flex justify-center ml-4">
              <RegionSelect v-model="region" />
            </div>
          </div>
        </v-tabs>
      </v-card-text>
    </v-card>

    <component :is="tabItems[tab].value" :region="region" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useQuery, useRouter } from '@kubegems/extension/router';
  import { computed, ref } from 'vue';

  import RegionSelect from '../components/RegionSelect.vue';
  import OpenImage from './components/OpenImage.vue';
  import ShareSet from './components/ShareSet.vue';
  import Tuning from './components/Tuning.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const query = useQuery();
  const router = useRouter();

  const tabMap = {
    modelset: 0,
    dataset: 1,
    condatemplate: 2,
    image: 3,
    tuning: 4,
    codeset: 5,
  };
  const tab = ref(tabMap[query.value.tab] || 0);
  const tabItems = [
    { text: i18nLocal.t('resource.modelset'), value: ShareSet, tab: 'modelset', icon: 'data-model' },
    { text: i18nLocal.t('resource.dataset'), value: ShareSet, tab: 'dataset', icon: 'data-generic' },
    { text: i18nLocal.t('resource.condatemplate'), value: ShareSet, tab: 'condatemplate', icon: 'data-conda' },
    { text: i18nLocal.t('resource.image'), value: OpenImage, tab: 'image', icon: 'data-code-image' },
    { text: i18nLocal.t('resource.tuning'), value: Tuning, tab: 'tuning', icon: 'data-tuning' },
    { text: i18nLocal.t('resource.codeset'), value: ShareSet, tab: 'codeset', icon: 'data-code' },
  ];
  const tabChanged = () => {
    router.replace({
      query: {
        ...query.value,
        tab: tabItems[tab.value].tab,
      },
    });
  };

  const filters = computed(() => {
    let _filter: any = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];
    if (query.value.tab === 'image') {
      _filter.push({
        text: i18nLocal.t('filter.for'),
        value: 'for',
        items: [
          { text: i18nLocal.t('tip.modeling'), value: 'modeling', parent: 'for' },
          { text: i18nLocal.t('tip.training'), value: 'training', parent: 'for' },
          { text: i18nLocal.t('tip.generic'), value: 'generic', parent: 'for' },
          { text: i18nLocal.t('tip.inference'), value: 'inference', parent: 'for' },
          { text: i18nLocal.t('tip.dataclean'), value: 'clean', parent: 'for' },
        ],
      });
    }
    return _filter;
  });

  const region = ref(void 0);
</script>
