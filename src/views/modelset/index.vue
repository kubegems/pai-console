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
    <BaseRegionHeader />
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn class="primary--text" small text @click="viewShareSet">
            <v-icon left small>mdi-share-variant</v-icon>
            {{ i18nLocal.t('tip.share_modelset') }}
          </v-btn>
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <template v-if="useQueueCheck()">
      <v-card>
        <v-card-text class="pa-3">
          <v-tabs v-model="tab" class="rounded-t" height="40" @change="getModelsetList({ page: 1, size: 16 })">
            <v-tab v-for="item in tabItems" :key="item.tab">
              <BaseLogo class="mr-2" :icon-name="item.tab" :ml="0" :mt="1" :width="20" />
              {{ item.text }}
            </v-tab>
            <v-spacer />
            <BaseFilter1
              :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }"
              :filters="filters"
            />
            <v-switch
              v-model="filterCreator"
              class="ml-3 mt-2"
              hide-details
              :label="i18nLocal.t('tip.view_my')"
              @change="filterCreatorChanged"
            />
          </v-tabs>
        </v-card-text>
      </v-card>

      <div
        id="model__set"
        class="card"
        :style="{ height: `calc((100vh - 260px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
      >
        <v-row v-scroll:#model__set="_.debounce(scrolled, 50)" class="mt-3">
          <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
            <v-hover #default="{ hover }">
              <v-card class="mx-auto pa-3" :elevation="hover ? 5 : 0" flat height="100%">
                <v-menu
                  :attach="`#p${item.name.replaceAll('.', '-')}`"
                  bottom
                  :close-delay="200"
                  max-width="350"
                  min-width="80"
                  nudge-top="-8px"
                  open-on-hover
                  right
                >
                  <template #activator="{ on }">
                    <v-progress-linear
                      class="card__linear kubegems__pointer"
                      :color="item.status.color"
                      height="6"
                      :value="item.status.progress"
                      v-on="on"
                    />
                    <div :id="`p${item.name.replaceAll('.', '-')}`" />
                  </template>
                  <v-card>
                    <v-card-text class="pa-3 text-body-2">
                      {{ i18n.t('used') }}: {{ item.status.size }} /
                      {{ item.config && item.config.capacity ? item.config.capacity : 0 }} ({{
                        item.status.progress ? item.status.progress.toFixed(2) : 0
                      }}%)
                    </v-card-text>
                  </v-card>
                </v-menu>

                <template v-if="item.public">
                  <v-flex
                    v-for="(item, key) in [
                      { t: 100, r: 20 },
                      { t: 160, r: 50 },
                      { t: 100, r: 80 },
                      { t: 160, r: 110 },
                      { t: 100, r: 140 },
                      { t: 160, r: 170 },
                      { t: 100, r: 200 },
                      { t: 160, r: 230 },
                      { t: 100, r: 260 },
                    ]"
                    :key="key"
                    class="watermark"
                    :style="{ top: `${item.t}px`, right: `${item.r}px` }"
                  >
                    {{ i18nLocal.t('tip.public_modelset') }}
                  </v-flex>
                </template>
                <v-menu left>
                  <template #activator="{ on }">
                    <v-btn :class="{ 'float-right': true }" icon>
                      <v-icon color="primary" small v-on="on"> mdi-cog </v-icon>
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-text class="pa-2">
                      <v-flex v-if="item.public">
                        <v-btn color="error" small text @click="privateModel(item)">
                          {{ i18nLocal.t('operate.private') }}
                        </v-btn>
                      </v-flex>
                      <v-flex v-else>
                        <v-btn color="primary" small text @click="openModelset(item)">
                          {{ i18nLocal.t('operate.open') }}
                        </v-btn>
                      </v-flex>
                      <v-flex>
                        <v-btn color="primary" small text @click="publishModel(item)">
                          {{ i18nLocal.t('operate.publish') }}
                        </v-btn>
                      </v-flex>
                      <v-flex>
                        <v-btn color="primary" small text @click="editModelset(item)">
                          {{ i18n.t('operate.edit') }}
                        </v-btn>
                      </v-flex>
                      <v-flex>
                        <v-btn color="error" small text @click="removeModelset(item)">
                          {{ i18n.t('operate.delete') }}
                        </v-btn>
                      </v-flex>
                    </v-card-text>
                  </v-card>
                </v-menu>
                <div class="text-h6 primary--text float-left card__first-title">
                  <v-menu
                    v-if="item.name.length > 30"
                    bottom
                    :close-delay="200"
                    max-width="350"
                    min-width="80"
                    open-on-hover
                    right
                  >
                    <template #activator="{ on }">
                      <div class="card__name" v-on="on">
                        {{ item.name }}
                      </div>
                    </template>
                    <v-card>
                      <v-card-text class="pa-3 text-body-2"> {{ item.name }} </v-card-text>
                    </v-card>
                  </v-menu>
                  <div v-else class="card__name">
                    {{ item.name }}
                  </div>
                </div>
                <div class="kubegems__clear-float" />
                <div class="mb-2 text-caption">
                  {{ moment(item.updatedAt).format('YYYY-MM-DD HH:mm:ss') }} By {{ item.creator }}
                </div>

                <v-divider />
                <v-list-item class="px-0" three-line>
                  <v-list-item-avatar class="primary--text" size="80" tile>
                    <BaseLogo
                      default-logo="pai"
                      :icon-name="(item.labels && item.labels[PAI_MODALSET_CATALOG_KEY]) || 'modelgeneric'"
                      :width="70"
                    />
                  </v-list-item-avatar>
                  <v-list-item-content class="card__content">
                    {{ item.description }}
                  </v-list-item-content>
                </v-list-item>

                <v-card-actions class="px-0">
                  <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd">
                    <v-icon color="orange" small>mdi-chart-donut</v-icon>
                    Size: {{ item.status.size || 0 }}
                    <span class="mx-2" />
                  </v-list-item-subtitle>
                  <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd">
                    <v-icon color="orange" small>mdi-bucket</v-icon>
                    Objects: {{ item.status.count || 0 }}
                    <span class="mx-2" />
                  </v-list-item-subtitle>
                  <v-spacer />
                  <v-spacer />
                  <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc text-end">
                    <v-btn class="px-1" color="primary" small text @click="viewSet(item)">
                      {{ i18nLocal.t('operate.view_c', [i18nLocal.t('resource.model')]) }}
                    </v-btn>
                  </v-list-item-subtitle>
                </v-card-actions>
              </v-card>
            </v-hover>
          </v-col>
          <v-col class="pt-0" cols="3">
            <v-hover #default="{ hover }">
              <v-card
                class="kubegems__full-height kubegems__pointer"
                :elevation="hover ? 5 : 0"
                flat
                min-height="244"
                @click="registModel"
              >
                <v-card-text class="pa-0 kubegems__full-height">
                  <v-list-item class="kubegems__full-height" three-line>
                    <v-list-item-content>
                      <div block class="text-h6 primary--text text-center">
                        <v-icon class="mt-n1" color="primary">mdi-plus-box</v-icon>
                        {{ i18n.t('operate.create_c', [i18nLocal.t('resource.model')]) }}
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                </v-card-text>
              </v-card>
            </v-hover>
          </v-col>
        </v-row>

        <div v-if="state.loading" class="my-3 py-2 text-center card__scroll__loading">
          <BaseDropProgress :progress="config.layout.PLATFORM" />
        </div>

        <v-btn
          bottom
          class="card__top"
          color="primary"
          direction="left"
          fab
          fixed
          right
          transition="slide-x-reverse-transition"
          @click="registModel"
        >
          <v-icon>mdi-plus</v-icon>
        </v-btn>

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
      </div>
    </template>

    <BaseQueuePremission v-else />

    <ModelForm ref="modelset" @refresh="getModelsetList({ page: 1, size: 16 })" />
    <Publish ref="publish" />
    <ViewSet ref="viewer" />
    <ShareSet ref="share" @viewSet="viewSet" />
  </v-container>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { PAI_MODALSET_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import { beautifyFloatNum, beautifyStorageUnit, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import _ from 'lodash';
  import moment from 'moment';
  import { reactive, ref, watch } from 'vue';

  import { SetBase } from '../../api/base';
  import { Modelset } from '../../api/modelset';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import ShareSet from '../components/ShareSet.vue';
  import ViewSet from '../components/ViewSet.vue';
  import ModelForm from './components/ModelForm/index.vue';
  import Publish from './components/Publish/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tab.all'), value: 'all', tab: 'mdi:all-inclusive' },
    { text: 'pytorch', value: 'pytorch', tab: 'pytorch' },
    { text: 'transformers', value: 'transformers', tab: 'transformers' },
    { text: 'tensorflow', value: 'tensorflow', tab: 'tensorflow' },
    // { text: 'onnx', value: 'onnx', tab: 'onnx' },
    { text: 'keras', value: 'keras', tab: 'keras' },
    { text: i18nLocal.t('tab.other'), value: 'other', tab: 'modelgeneric' },
  ];

  let pagination: Pagination<Modelset> = reactive<Pagination<Modelset>>({
    page: 1,
    size: 16,
    pageCount: 0,
    items: [],
    search: '',
  });

  const filterCreator = ref(false);
  const filterCreatorChanged = (): void => {
    getModelsetList({ page: 1, size: 16 });
  };

  const getModelsetList = async (params: KubePaginationRequest = pagination, append = false): Promise<void> => {
    const labelSelector: string =
      tab.value === 0
        ? null
        : stringifySelector({
            matchExpressions: [
              {
                key: PAI_MODALSET_CATALOG_KEY,
                operator: 'in',
                values: [tabItems[tab.value].value],
              },
            ],
          });
    const data = await new Modelset({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getModelsetList({
      page: params.page,
      size: params.size,
      noprocessing: append,
      'label-selector': labelSelector,
      creator: filterCreator.value ? store.state.User.Username : '',
      search: params.search || '',
    });

    if (append) {
      pagination.items = pagination.items.concat(convertResponse2Pagination(data).items);
    } else {
      pagination = Object.assign(pagination, convertResponse2Pagination(data));
    }

    const metrics = await new SetBase().getSetBucketMetrics(
      pagination.items.map((p) => {
        return p.status.bucket;
      }),
      { noprocessing: true },
    );
    pagination.items.forEach((p) => {
      p.status.size = beautifyStorageUnit(parseFloat(metrics.size[p.status.bucket] || '0'));
      p.status.count = beautifyFloatNum(parseInt(metrics.count[p.status.bucket] || '0'), 0);
      p.status.progress = (sizeOfStorage(p.status.size) / sizeOfStorage(p?.config?.capacity || '0')) * 100;
      p.status.color = p.status.progress > 90 ? 'error darken-1' : p.status.progress > 80 ? 'orange' : 'primary';
    });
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
      if (!usePreCheck() || !useQueueCheck()) return;
      getModelsetList();
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const modelset = ref(null);
  const registModel = (): void => {
    modelset.value.open();
  };

  const editModelset = (item: Modelset): void => {
    modelset.value.init(item);
    modelset.value.open();
  };

  const removeModelset = (item: Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.model')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.model')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Modelset(param.item).deleteModelset();
          getModelsetList();
        }
      },
    });
  };

  const openModelset = (item: Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.open_c', [i18nLocal.t('resource.model')]),
      content: {
        text: `${i18nLocal.t('operate.open_c', [i18nLocal.t('resource.model')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.public = true;
          await new Modelset(param.item).updateModelset();
          getModelsetList();
        }
      },
    });
  };

  const privateModel = (item: Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.private_c', [i18nLocal.t('resource.model')]),
      content: {
        text: `${i18nLocal.t('operate.private_c', [i18nLocal.t('resource.model')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.public = false;
          await new Modelset(param.item).updateModelset();
          getModelsetList();
        }
      },
    });
  };

  const viewer = ref(null);
  const viewSet = (item: Modelset): void => {
    viewer.value.open();
    viewer.value.init(item, `${i18nLocal.t('resource.model')} ${item.name}`);
  };

  const share = ref(null);
  const viewShareSet = (): void => {
    share.value.open(i18nLocal.t('tip.share_modelset'), 'modelset');
  };

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('model__set').clientHeight >= e.target.scrollHeight - 1) {
      pagination.page += 1;
      if (pagination.pageCount < pagination.page) return;
      state.loading = true;
      await getModelsetList(pagination, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('model__set');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const publish = ref(null);
  const publishModel = (item: Modelset): void => {
    publish.value.open();
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__linear {
      position: absolute;
      left: 0;
      top: 0;
    }

    &__name {
      white-space: nowrap;
      overflow: auto;
      word-break: break-word;
      text-overflow: ellipsis;
      width: 90%;
    }

    &__first-title {
      width: 80%;
    }

    &__title {
      word-break: break-word;
      white-space: break-spaces;
      font-weight: bold;
      min-height: 38px;
      max-height: 57px;
    }

    &__top {
      bottom: 75px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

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

    &__desc {
      line-height: 24px;

      &__wd {
        min-width: 145px;
      }
    }

    &__content {
      max-height: 105px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }
  .watermark {
    position: absolute;
    color: grey;
    opacity: 0.5;
    font-size: 1rem;
    rotate: -35deg;
    font-weight: 300;
    text-shadow: 0 0 2px #444444;
  }
</style>
