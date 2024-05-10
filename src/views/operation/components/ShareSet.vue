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
  <div>
    <div
      id="open__set"
      :style="{ height: `calc((100vh - 260px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
    >
      <v-row v-scroll:#open__set="_.debounce(scrolled, 50)" class="mt-0">
        <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="4">
          <SetCard
            v-if="!query.tab || query.tab === 'modelset' || query.tab === 'dataset'"
            :key="item.key || `shareset_${index}`"
            apply-for="management"
            :inited="Boolean(item.instance)"
            :item="item"
            :kind="query.tab || 'modelset'"
            @editSet="editSet"
            @initSet="initSet"
            @removeSet="removeSet"
          />
          <CodeCard
            v-else-if="query.tab === 'codeset'"
            :inited="Boolean(item.instance)"
            :item="item"
            @editCodeset="editSet"
            @initCodeset="initSet"
            @removeCodeset="removeSet"
          />
          <CondaTemplateInfoCard
            v-else-if="query.tab === 'condatemplate'"
            admin
            :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
            :item="item"
            @delete="removeSet"
            @edit="editSet"
            @openIntro="openIntro"
          />
        </v-col>
        <v-col class="pt-0" cols="4">
          <v-hover #default="{ hover }">
            <v-card
              class="kubegems__full-height kubegems__pointer"
              :elevation="hover ? 5 : -1"
              :min-height="query.tab === 'condatemplate' ? 134 : 89"
              outlined
              @click="createSet"
            >
              <v-card-text class="pa-0 kubegems__full-height">
                <v-list-item class="kubegems__full-height" three-line>
                  <v-list-item-content>
                    <div block class="text-h6 primary--text justify-center d-flex">
                      <BaseIcon
                        class="mr-1"
                        :color="config.theme.THEME_COLOR.primary"
                        height="28px"
                        icon="tabler:square-rounded-plus"
                        :style="{ marginTop: '2px' }"
                        width="28px"
                      />
                      {{ i18n.t('operate.create_c', [i18nLocal.t(`resource.${query.tab || 'modelset'}`)]) }}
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
    </div>

    <v-btn
      bottom
      class="card__top"
      color="white"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="createSet"
    >
      <img src="/icon/common/plus.png" width="30px" />
    </v-btn>

    <v-btn
      v-if="offsetTop"
      bottom
      class="card__top_s"
      color="white"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="goToTop"
    >
      <img src="/icon/common/up.png" width="30px" />
    </v-btn>

    <ModelForm ref="model" share @refresh="getPublicSetList" />
    <DatasetForm ref="dataset" share @refresh="getPublicSetList" />
    <CodeForm ref="code" @refresh="getPublicSetList" />
    <SpaceForm ref="workspace" @refresh="getPublicSetList" />
    <CondaTemplateIntro ref="intro" @refresh="getPublicSetList" />
  </div>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import {
    beautifyFloatNum,
    beautifyStorageUnit,
    randomString,
    sizeOfStorage,
    sleep,
  } from '@kubegems/libs/utils/helpers';
  import _ from 'lodash';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Codeset } from '../../../api/codeset';
  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Region } from '../../../api/region';
  import { Template } from '../../../api/template';
  import CodeCard from '../../codeset/components/CodeCard.vue';
  import CodeForm from '../../codeset/components/CodeForm.vue';
  import SetCard from '../../components/SetCard.vue';
  import DatasetForm from '../../dataset/components/DatasetForm/index.vue';
  import ModelForm from '../../modelset/components/ModelForm/index.vue';
  import CondaTemplateInfoCard from '../../space/components/CondaTemplateInfoCard.vue';
  import CondaTemplateIntro from '../../space/components/CondaTemplateIntro/index.vue';
  import SpaceForm from '../../space/components/SpaceForm/index.vue';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      region?: Region;
    }>(),
    {
      region: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const query = useQuery();

  const state = reactive({
    loading: false,
  });

  let pagination: Pagination<Template> = reactive<Pagination<Template>>({
    page: 1,
    size: 16,
    pageCount: 0,
    items: [],
    search: '',
    noprocessing: false,
    source: '',
  });

  const getPublicSetList = async (params: KubePaginationRequest = pagination, append = false): Promise<void> => {
    const data = await new Template({
      kind: query.value.tab === 'condatemplate' ? 'conda' : query.value.tab || 'modelset',
    }).getTemplateList({
      page: params.page,
      size: params.size,
      noprocessing: append || params.noprocessing,
      region: props.region?.name || '',
      search: params.search || query.value.search || '',
    });

    if (append) {
      pagination.items = pagination.items.concat((convertResponse2Pagination(data as any) as any).items);
    } else {
      pagination = Object.assign(pagination, convertResponse2Pagination(data as any));
    }

    pagination.items.forEach((p) => {
      p.status = {};
      p.status.sizeShow = beautifyStorageUnit(parseFloat(p.instance?.status?.size || '0'));
      p.status.countShow = beautifyFloatNum(parseInt(p.instance?.status?.objectsCount || '0'), 0);
      p.status.progress = (sizeOfStorage(p.status.size) / sizeOfStorage(p.instance?.config?.capacity || '0')) * 100;
      p.status.color = p.status.progress > 90 ? 'error' : p.status.progress > 80 ? 'warning' : 'primary';
      p.key = randomString(6);
    });

    pagination.items = pagination.items.slice();
    pagination.noprocessing = true;
  };

  watch(
    () => query.value.search,
    async (newValue) => {
      pagination.search = newValue || '';
      pagination.items = [];
      pagination.page = 1;
      pagination.noprocessing = false;
      getPublicSetList();
    },
    {
      deep: true,
    },
  );

  onMounted(() => {
    pagination.items = [];
    pagination.page = 1;
    getPublicSetList();
  });

  watch(
    () => props.region,
    async (newValue) => {
      if (newValue) {
        pagination.noprocessing = false;
        pagination.items = [];
        pagination.page = 1;
        await getPublicSetList();
      }
    },
    { deep: true },
  );

  const offsetTop = ref<number>(0);
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('open__set').clientHeight >= e.target.scrollHeight - 1) {
      if (pagination.pageCount <= pagination.page) return;
      pagination.page += 1;
      state.loading = true;
      await getPublicSetList(pagination, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('open__set');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const model = ref<any>(void 0);
  const dataset = ref<any>(void 0);
  const code = ref<any>(void 0);
  const workspace = ref<any>(void 0);
  const createSet = () => {
    if (!query.value.tab || query.value.tab === 'modelset') model.value.open(true);
    else if (query.value.tab === 'dataset') dataset.value.open(true);
    else if (query.value.tab === 'codeset') code.value.open(true);
    else if (query.value.tab === 'condatemplate') workspace.value.open('condatemplate', true);
  };

  const editSet = (item: Template) => {
    if (!query.value.tab || query.value.tab === 'modelset') {
      model.value.open(true);
      model.value.init(item);
    } else if (query.value.tab === 'dataset') {
      dataset.value.open(true);
      dataset.value.init(item);
    } else if (query.value.tab === 'codeset') {
      code.value.open(true);
      code.value.init(item);
    } else if (query.value.tab === 'condatemplate') {
      workspace.value.open('condatemplate', true);
      workspace.value.init(item);
    }
  };

  const initSet = (item: Template) => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.init_c', [i18nLocal.t(`resource.${query.value.tab || 'modelset'}`)]),
      content: {
        text: `${i18nLocal.t('operate.init_c', [i18nLocal.t(`resource.${query.value.tab || 'modelset'}`), item.name])}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          if (param.item.kind === 'modelset') {
            await new Modelset(param.item.config.apply).addModelset();
          } else if (param.item.kind === 'dataset') {
            await new Dataset(param.item.config.apply).addDataset();
          } else if (param.item.kind === 'codeset') {
            await new Codeset(param.item.config.apply).addCodeset();
          }
          await sleep(500);
          getPublicSetList();
        }
      },
    });
  };

  const removeSet = (item: Template) => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t(`resource.${query.value.tab || 'modelset'}`)]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t(`resource.${query.value.tab || 'modelset'}`)])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Template(param.item).deleteTemplate();
          await sleep(500);
          getPublicSetList();
        }
      },
    });
  };

  const intro = ref<any>(void 0);
  const openIntro = (item: Template) => {
    intro.value.open(item.config.apply, Boolean(item.instance));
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

    &__top {
      bottom: 75px;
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
../../space1/components/CondaTemplateInfoCard.vue../../space1/components/CondaTemplateIntro/index.vue../../space1/components/SpaceForm/index.vue
