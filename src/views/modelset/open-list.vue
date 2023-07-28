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
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <RegionSelect v-model="region" class="float-left" />
          <v-btn class="primary--text float-right mt-1" small text @click="returnManagePage">
            <v-icon left small>mdi-reply</v-icon>
            {{ i18n.t('operate.return') }}
          </v-btn>
          <div class="kubegems__clear-float" />
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <v-card class="mb-3 rounded">
      <v-card-text class="pa-3">
        <v-tabs v-model="tab" class="rounded-t" height="40" @change="tabChanged">
          <v-tab v-for="item in tabItems" :key="item.value">
            <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
            {{ item.text }}
          </v-tab>
          <v-spacer />
          <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />
        </v-tabs>
      </v-card-text>
    </v-card>

    <div id="open__modelset" :style="{ height: `${height}px`, overflowY: 'auto', overflowX: 'hidden' }">
      <v-row v-scroll:#open__modelset="_.debounce(scrolled, 50)" class="mt-0">
        <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
          <SetCard
            apply-for="management"
            :item="item"
            kind="modelset"
            @refreshCache="refreshCache"
            @viewSet="viewSet"
          />
        </v-col>
      </v-row>

      <div v-if="state.loading" class="my-3 py-2 text-center card__scroll__loading">
        <BaseDropProgress :progress="config.layout.PLATFORM" />
      </div>
    </div>

    <v-btn
      v-if="offsetTop"
      bottom
      class="card__top_s"
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="goToTop"
    >
      <v-icon>mdi-chevron-double-up</v-icon>
    </v-btn>

    <ViewSet ref="viewer" />
  </v-container>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import _ from 'lodash';
  import { ComputedRef, computed, reactive, ref, watch } from 'vue';

  import { Modelset } from '../../api/modelset';
  import RegionSelect from '../components/RegionSelect.vue';
  import SetCard from '../components/SetCard.vue';
  import ViewSet from '../components/ViewSet.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const router = useRouter();
  const routeParams = useParams();
  const store = useStore();
  const i18nLocal = useI18n();

  const state = reactive({
    loading: false,
  });

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 260) / store.state.Scale).toString());
  });

  const tab = ref(0);
  const tabItems = [
    { text: 'Hugging Face', value: 'huggingface', icon: 'huggingface' },
    { text: 'Model X', value: 'modelx', icon: 'kubegems' },
  ];
  const tabChanged = (): void => {
    pagination.page = 1;
    getPublicModelsetList();
  };

  let pagination: Pagination<Modelset> = reactive<Pagination<Modelset>>({
    page: 1,
    size: 16,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getPublicModelsetList = async (params: KubePaginationRequest = pagination, append = false): Promise<void> => {
    const data = await new Modelset({
      region: region.value.name,
    }).getPublicModelsetList({
      page: params.page,
      size: params.size,
      noprocessing: append,
      search: params.search || '',
      source: tabItems[tab.value].value || '',
    });

    if (append) {
      pagination.items = pagination.items.concat(convertResponse2Pagination(data).items);
    } else {
      pagination = Object.assign(pagination, convertResponse2Pagination(data));
    }

    pagination.items = pagination.items.slice();
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];
  const query = useQuery();
  watch(
    () => query,
    async (newValue) => {
      if (!newValue) return;
      if (newValue.value.search) {
        pagination.search = newValue.value.search;
      } else {
        pagination.search = '';
      }
      pagination.page = 1;
      getPublicModelsetList();
    },
    {
      deep: true,
    },
  );

  const region = ref(void 0);
  watch(
    () => region.value,
    (newValue) => {
      if (newValue) {
        getPublicModelsetList();
      }
    },
    { deep: true, immediate: true },
  );

  const offsetTop = ref<number>(0);
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('open__modelset').clientHeight >= e.target.scrollHeight - 1) {
      pagination.page += 1;
      if (pagination.pageCount < pagination.page) return;
      state.loading = true;
      await getPublicModelsetList(pagination, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('open__modelset');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const viewer = ref(null);
  const viewSet = (item: Modelset): void => {
    viewer.value.open();
    viewer.value.init(item, `${i18nLocal.t('resource.model')} ${item.name}`);
  };

  const refreshCache = (item: Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.recache_c', [i18nLocal.t('resource.model')]),
      content: {
        text: `${i18nLocal.t('operate.recache_c', [i18nLocal.t('resource.model')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Modelset(param.item).reCacheModelsetByAdmin();
          getPublicModelsetList();
        }
      },
    });
  };

  const returnManagePage = (): void => {
    router.push({
      name: 'admin-pai-management',
      params: {
        ...routeParams.value,
      },
    });
  };
</script>

<style lang="scss" scoped>
  .card {
    &__top_s {
      bottom: 130px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__scroll {
      &__loading {
        position: relative;
        height: 70px;
      }
    }
  }
</style>
