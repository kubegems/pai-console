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
  <div id="model__store" class="card" :style="{ height: `${height}px`, overflowY: 'auto', overflowX: 'hidden' }">
    <v-row v-scroll:#model__store="_.debounce(scrolled, 50)" class="mt-0">
      <v-col v-for="(item, index) in items" :key="index" class="pt-0" cols="3">
        <v-hover #default="{ hover }">
          <v-card class="mx-auto card__pos" :elevation="hover ? 5 : 0" flat height="100%">
            <v-list-item class="mb-5" three-line>
              <v-list-item-avatar size="80" tile>
                <BaseLogo default-logo="model" :icon-name="''" :ml="0" :width="60" />
              </v-list-item-avatar>
              <v-list-item-content>
                <v-list-item-title class="text-subtitle-1 mb-3 card__title">
                  <a @click="toDetail(item)">{{ item.name }}</a>
                  <v-icon v-if="item.annotations && item.annotations['recommendation-score'] >= 80" color="error">
                    mdi-fire
                  </v-icon>
                </v-list-item-title>

                <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                  {{ i18n.t('resource.type') }} :
                  {{ item.metadata && item.metadata.task ? item.metadata.task.join(',') : '' }}
                </v-list-item-subtitle>
                <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                  License : {{ item.metadata && item.metadata.license ? item.metadata.license.join(',') : '' }}
                </v-list-item-subtitle>
                <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                  {{ i18nLocal.t('tip.last_update_at') }} :
                  {{ item.modified ? moment(item.modified).format('lll') : i18n.t('data.unknown') }}
                </v-list-item-subtitle>
                <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                  <v-icon color="grey" small>mdi-download</v-icon>
                  {{ beautifyFloatNum(item.annotations ? item.annotations.downloads || 0 : 0) }}
                  <span class="mx-2" />
                  <v-icon color="orange" small>mdi-heart</v-icon>
                  {{ beautifyFloatNum(item.annotations ? item.annotations.likes || 0 : 0, 0) }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
            <v-card-actions class="pl-4 pr-2 py-0 mb-2" :style="{ position: 'absolute', bottom: '0', width: '100%' }">
              <div>
                <v-rating
                  background-color="orange lighten-3"
                  color="orange"
                  dense
                  half-increments
                  readonly
                  small
                  :value="item.rating ? item.rating.rating : 0"
                />
              </div>
              <v-spacer />
              <v-btn color="primary" small text @click="toDetail(item)"> {{ i18n.t('operate.detail') }} </v-btn>
            </v-card-actions>

            <template v-if="item.annotations && item.annotations['recommendation-score']">
              <v-flex v-if="item.annotations['recommendation-score']" class="card__watermark-bg" />
              <v-flex
                v-if="item.annotations['recommendation-score']"
                :class="`${store.state.Locale === 'en' ? 'card__watermark-en' : 'card__watermark'} font-weight-medium`"
              >
                {{ i18nLocal.t('tip.recommend') }}
              </v-flex>
            </template>
          </v-card>
        </v-hover>
      </v-col>
    </v-row>

    <div v-if="state.loading" class="my-3 py-2 text-center card__scroll__loading">
      <BaseDropProgress :progress="config.layout.PLATFORM" />
    </div>

    <v-btn
      v-if="offsetTop"
      bottom
      class="card__top"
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

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import _ from 'lodash';
  import moment from 'moment';
  import { ComputedRef, computed, reactive, ref, watch } from 'vue';

  import { AIHunPaginationRequest, HubIndex } from '../../../../../api/hub';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      kind?: string;
    }>(),
    {
      kind: 'model',
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();
  const routeParams = useParams();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 210) / store.state.Scale).toString());
  });

  let pagination: AIHunPaginationRequest = reactive<AIHunPaginationRequest>({
    limit: 28,
    continue: '',
  });
  const items = ref<HubIndex[]>([]);

  const getIndexList = async (search: { [key: string]: string } = {}, append = false): Promise<void> => {
    const selector = stringifySelector({
      matchExpressions: [
        {
          key: 'kind',
          operator: 'in',
          values: [props.kind],
        },
      ].concat(
        ['task', 'tags', 'license']
          .map((key) => {
            if (query.value[key])
              return {
                key: key,
                operator: 'in',
                values: [query.value[key]],
              };
          })
          .filter((f) => Boolean(f)),
      ),
    });
    if (append && !pagination.continue) return;
    let queryParams: any = { ...query.value, selector: selector, ...pagination, ...search };
    if (append) {
      queryParams = { ...queryParams, noprocessing: true };
    }
    const _data = await new HubIndex().getHubIndexList(queryParams);

    if (append) {
      items.value = items.value.concat(_data.items);
    } else {
      items.value = _data.items;
    }
    pagination.continue = _data.continue as string;
    router.replace({ query: { ...query.value, selector: selector, ...search } });
  };

  const search = (s: string): void => {
    getIndexList({ search: s, continue: '' });
  };

  const filter = (filter: { [key: string]: string }): void => {
    router.replace({ query: { ...query.value, ...filter } });
    getIndexList({ ...filter, continue: '' });
  };

  defineExpose({
    search,
    filter,
  });

  const toDetail = (item: HubIndex) => {
    const splitIndex = item.name.indexOf('/');
    const project = item.name.substring(0, splitIndex);
    const repository = item.name.substring(splitIndex + 1);
    router.push({
      name: 'pai-hub-detail',
      params: {
        ...routeParams.value,
        name: item.name,
      },
      query: {
        project: project,
        repository: repository,
      },
    });
  };

  const beautifyFloatNum = (num: number, decimal = 1): string => {
    let result = num;
    const units = ['', 'K', 'M'];
    for (const index in units) {
      if (Math.abs(result) < 1000.0) {
        return `${result.toFixed(decimal)} ${units[index]}`;
      }
      result /= 1000.0;
    }
    return `${result.toFixed(decimal)} Yi`;
  };

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document?.getElementById('model__store')?.clientHeight >= e.target.scrollHeight - 1) {
      if (!pagination.continue) return;
      state.loading = true;
      await getIndexList({}, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('model__store');
    container?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  watch(
    () => props.kind,
    async (newValue) => {
      if (!newValue) return;
      pagination.continue = '';
      getIndexList();
    },
    { deep: true, immediate: true },
  );
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__desc {
      line-height: 24px;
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

    &__scroll {
      &__loading {
        position: relative;
        height: 70px;
      }
    }

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 105px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 10px;
      right: 7px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }

    &__watermark-en {
      position: absolute;
      top: 14px;
      right: 0;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }
</style>
