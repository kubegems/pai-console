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
    <div
      id="open__image"
      :style="{ height: `calc((100vh - 260px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
    >
      <v-row v-scroll:#open__set="_.debounce(scrolled, 50)" class="mt-0">
        <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
          <LLMCard
            admin
            :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
            :item="item"
            @deleteLLm="removeLLm"
            @editLLm="editLLm"
            @openIntro="openIntro"
          />
        </v-col>
        <v-col class="pt-0" cols="3">
          <v-hover #default="{ hover }">
            <v-card
              class="kubegems__full-height kubegems__pointer"
              :elevation="hover ? 5 : -1"
              min-height=" 134 "
              outlined
              @click="createLLm"
            >
              <v-card-text class="pa-0 kubegems__full-height">
                <v-list-item class="kubegems__full-height" three-line>
                  <v-list-item-content>
                    <div block class="text-h6 primary--text justify-center d-flex">
                      {{ i18n.t('operate.create_c', [i18nLocal.t(`resource.${query.tab}_framework`)]) }}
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
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="createLLm"
    >
      <v-icon>mdi-plus</v-icon>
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

    <TemplateForm ref="llm" share @refresh="getTemplateList" />
    <LLMIntro ref="intro" @refresh="getTemplateList" />
  </div>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { sleep } from '@kubegems/libs/utils/helpers';
  import _ from 'lodash';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { JobTemplate } from '../../../api/jobtemplate';
  import { Region } from '../../../api/region';
  import LLMCard from '../../llm/components/LLMCard.vue';
  import LLMIntro from '../../llm/components/LLMIntro/index.vue';
  import { useI18n } from '../i18n';
  import TemplateForm from './TemplateForm/index.vue';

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

  let pagination: Pagination<JobTemplate> = reactive<Pagination<JobTemplate>>({
    page: 1,
    size: 1000,
    pageCount: 0,
    items: [],
    search: '',
  });

  const kindMap = {
    inference: 'inference',
    tuning: 'training',
  };

  const getTemplateList = async (params = pagination): Promise<void> => {
    const data = await new JobTemplate({ kind: kindMap[query.value.tab] || 'training' }).getTemplateList({
      page: params.page,
      size: params.size,
      search: params.search || '',
    });
    pagination = Object.assign(pagination, convertResponse2Pagination(data));
  };

  watch(
    () => query.value.search,
    async (newValue) => {
      pagination.search = newValue || '';
      pagination.items = [];
      pagination.page = 1;
      pagination.noprocessing = false;
      getTemplateList();
    },
    {
      deep: true,
    },
  );

  onMounted(() => {
    pagination.items = [];
    pagination.page = 1;
    getTemplateList();
  });

  watch(
    () => props.region,
    async (newValue) => {
      if (newValue) {
        pagination.noprocessing = false;
        pagination.items = [];
        pagination.page = 1;
        await getTemplateList();
      }
    },
    { deep: true },
  );

  const offsetTop = ref<number>(0);
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
  };

  const goToTop = () => {
    const container = document.getElementById('open__set') as any;
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const llm = ref<any>(void 0);
  const createLLm = () => {
    llm.value.open(true, true);
  };

  const editLLm = (item: JobTemplate) => {
    llm.value.open(true, true);
    llm.value.init(item);
  };

  const removeLLm = (item: JobTemplate) => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t(`resource.tuning`)]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t(`resource.tuning`)])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new JobTemplate(param.item).deleteTemplate();
          await sleep(500);
          getTemplateList();
        }
      },
    });
  };

  const intro = ref<any>(void 0);
  const openIntro = (item: JobTemplate) => {
    intro.value.open(item);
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
