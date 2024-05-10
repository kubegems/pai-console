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
      id="open__image"
      :style="{ height: `calc((100vh - 260px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
    >
      <v-row v-scroll:#open__set="_.debounce(scrolled, 50)" class="mt-0">
        <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="4">
          <TuningCard
            admin
            :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
            :item="item"
            @deleteTuningImage="removeTuningImage"
            @editTuningImage="editTuningImage"
            @openIntro="openIntro"
          />
        </v-col>
        <v-col class="pt-0" cols="4">
          <v-hover #default="{ hover }">
            <v-card
              class="kubegems__full-height kubegems__pointer"
              :elevation="hover ? 5 : -1"
              min-height=" 134 "
              outlined
              @click="createTuningImage"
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
                      {{ i18n.t('operate.create_c', [i18nLocal.t(`resource.tuning_image`)]) }}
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
      @click="createTuningImage"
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

    <TuningTemplateForm ref="tuning" share @refresh="getTuningTemplateList" />
    <TuningIntro ref="intro" @refresh="getTuningTemplateList" />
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
  import TuningCard from '../../tuning/components/TuningCard.vue';
  import TuningIntro from '../../tuning/components/TuningIntro/index.vue';
  import { useI18n } from '../i18n';
  import TuningTemplateForm from './TuningTemplateForm/index.vue';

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

  const getTuningTemplateList = async (params = pagination): Promise<void> => {
    const data = await new JobTemplate({ kind: 'training' }).getTemplateList({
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
      getTuningTemplateList();
    },
    {
      deep: true,
    },
  );

  onMounted(() => {
    pagination.items = [];
    pagination.page = 1;
    getTuningTemplateList();
  });

  watch(
    () => props.region,
    async (newValue) => {
      if (newValue) {
        pagination.noprocessing = false;
        pagination.items = [];
        pagination.page = 1;
        await getTuningTemplateList();
      }
    },
    { deep: true },
  );

  const offsetTop = ref<number>(0);
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
  };

  const goToTop = () => {
    const container = document.getElementById('open__set');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const tuning = ref<any>(void 0);
  const createTuningImage = () => {
    tuning.value.open(true, true);
  };

  const editTuningImage = (item: JobTemplate) => {
    tuning.value.open(true, true);
    tuning.value.init(item);
  };

  const removeTuningImage = (item: JobTemplate) => {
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
          getTuningTemplateList();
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
