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
          <v-btn color="primary" small text @click="refresh">
            <v-icon small>mdi-refresh</v-icon>
            {{ i18n.t('operate.refresh') }}
          </v-btn>
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <template v-if="useQueueCheck()">
      <v-card>
        <v-card-title class="py-4">
          <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />
          <v-switch
            v-model="filterCreator"
            class="ml-3"
            hide-details
            :label="i18nLocal.t('tip.view_my')"
            @change="filterCreatorChanged"
          />
        </v-card-title>
      </v-card>

      <div id="develop__set" class="card" :style="{ height: `${height}px`, overflowY: 'auto', overflowX: 'hidden' }">
        <v-row v-scroll:#develop__set="_.debounce(scrolled, 50)" class="mt-3">
          <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
            <v-hover #default="{ hover }">
              <v-card class="mx-auto pa-3" :elevation="hover ? 5 : 0" flat height="100%">
                <v-menu left>
                  <template #activator="{ on }">
                    <v-btn class="float-right" icon>
                      <v-icon color="primary" small v-on="on"> mdi-cog </v-icon>
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-text class="pa-2">
                      <v-flex v-if="item.config.paused">
                        <v-btn color="primary" small text @click="updateDevelop(item)">
                          {{ i18n.t('operate.edit') }}
                        </v-btn>
                      </v-flex>
                      <v-flex v-if="item.config.paused">
                        <v-btn color="primary" small text @click="startDevelop(item)">
                          {{ i18nLocal.t('operate.start') }}
                        </v-btn>
                      </v-flex>
                      <v-flex v-else>
                        <v-btn color="warning" small text @click="stopDevelop(item)">
                          {{ i18nLocal.t('operate.stop') }}
                        </v-btn>
                      </v-flex>
                      <v-flex>
                        <v-btn color="error" small text @click="removeDevelop(item)">
                          {{ i18n.t('operate.delete') }}
                        </v-btn>
                      </v-flex>
                    </v-card-text>
                  </v-card>
                </v-menu>
                <div class="text-h6 primary--text">
                  <div class="float-left">
                    <a @click="toDevelopDetail(item)">
                      {{ item.name }}
                    </a>
                  </div>
                  <div class="kubegems__clear-float" />
                </div>
                <div class="text-caption">
                  <div class="float-left">
                    {{ moment(item.updatedAt).format('YYYY-MM-DD HH:mm:ss') }} By {{ item.creator }}
                  </div>
                  <div class="float-right">
                    <BaseStatus
                      v-if="item.status.state.phase === 'Running'"
                      :bg-color="POD_STATUS_COLOR[item.status.state.phase]"
                      :status="item.status.state.phase || 'Unknown'"
                    />
                    <TaskStatusTip v-else :job="item">
                      <template #trigger>
                        <BaseStatus
                          :bg-color="POD_STATUS_COLOR[item.status.state.phase]"
                          :flashing="['Queued', 'Pending'].indexOf(item.status.state.phase) > -1"
                          :status="item.status.state.phase || 'Unknown'"
                        />
                      </template>
                    </TaskStatusTip>
                  </div>
                  <div class="kubegems__clear-float" />
                  <SkuInfo :instance="instanceMap[item.config.roles[0].sku.toLocaleLowerCase()]">
                    <template #trigger>
                      <BaseCollapseChips :chips="getShowSpec(item)" force-show icon="mdi-expansion-card" single-line />
                    </template>
                  </SkuInfo>
                  <v-menu
                    :close-delay="200"
                    max-width="350"
                    min-width="80"
                    nudge-right="5px"
                    nudge-top="35px"
                    open-on-hover
                    top
                  >
                    <template #activator="{ on }">
                      <v-btn
                        v-if="item.status.state.phase === 'Running'"
                        class="float-right pr-0"
                        color="primary"
                        small
                        text
                        v-on="on"
                        @click="toAddress(item)"
                      >
                        {{ i18nLocal.t('operate.open') }}
                      </v-btn>
                    </template>
                    <v-card>
                      <v-card-text class="pa-3 text-caption menu__break"> {{ getAddress(item) }} </v-card-text>
                    </v-card>
                  </v-menu>
                </div>

                <v-divider />
                <v-list-item class="px-0" three-line>
                  <v-list-item-avatar class="primary--text mb-0" size="80" tile>
                    <BaseLogo default-logo="pai" icon-name="mdi:graphql" :width="70" />
                  </v-list-item-avatar>
                  <v-list-item-content class="card__content">
                    {{ item.description }}
                  </v-list-item-content>
                </v-list-item>
              </v-card>
            </v-hover>
          </v-col>

          <v-col class="pt-0 pb-3" cols="3">
            <v-hover #default="{ hover }">
              <v-card
                class="kubegems__full-height kubegems__pointer"
                :elevation="hover ? 5 : 0"
                flat
                min-height="212"
                @click="addDevelopInstance"
              >
                <v-card-text class="pa-0 kubegems__full-height">
                  <v-list-item class="kubegems__full-height" three-line>
                    <v-list-item-content>
                      <div block class="text-h6 primary--text text-center">
                        <v-icon class="mt-n1" color="primary">mdi-plus-box</v-icon>
                        {{ i18n.t('operate.create_c', [i18nLocal.t('resource.instance')]) }}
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
          @click="addDevelopInstance"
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

    <DevelopForm ref="develop" @refresh="getJobList({ page: 1, size: 16 })" />
  </v-container>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import _ from 'lodash';
  import moment from 'moment';
  import { ComputedRef, computed, reactive, ref, watch } from 'vue';

  import { Instance } from '../../api/instance';
  import { Job } from '../../api/job';
  import config from '../../config.json';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import TaskStatusTip from '../task/components/TaskStatusTip.vue';
  import DevelopForm from './components/DevelopForm/index.vue';
  import SkuInfo from './components/SkuInfo.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const router = useRouter();
  const routeParams = useParams();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 268) / store.state.Scale).toString());
  });

  let pagination: Pagination<Job> = reactive<Pagination<Job>>({
    page: 1,
    size: 16,
    pageCount: 0,
    items: [],
    search: '',
    phase: '',
  });

  const filterCreator = ref(false);
  const filterCreatorChanged = (): void => {
    getJobList({ page: 1, size: 16 });
  };

  const getJobList = async (params: KubePaginationRequest = pagination, append = false): Promise<void> => {
    const data = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobList({
      page: params.page,
      size: params.size,
      kind: 'modeling',
      search: params.search || '',
      creator: filterCreator.value ? store.state.User.Username : '',
      phase: params.phase || '',
    });

    if (append) {
      pagination.items = pagination.items.concat(convertResponse2Pagination(data).items);
    } else {
      pagination = Object.assign(pagination, convertResponse2Pagination(data));
    }

    await getInstanceList();
    pagination.items = pagination.items.slice();
  };

  const filters = [
    { text: i18nLocal.t('filter.name'), value: 'search', items: [] },
    {
      text: i18nLocal.t('filter.status'),
      value: 'phase',
      items: [
        { text: 'Running', value: 'Running', parent: 'phase' },
        { text: 'Failed', value: 'Failed', parent: 'phase' },
        { text: 'Pending', value: 'Pending', parent: 'phase' },
        { text: 'Completed', value: 'Completed', parent: 'phase' },
      ],
    },
  ];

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
      if (newValue.value.phase) {
        pagination.phase = newValue.value.phase;
      } else {
        pagination.phase = '';
      }
      pagination.page = 1;
      if (!usePreCheck() || !useQueueCheck()) return;
      getJobList();
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const refresh = () => {
    if (!usePreCheck() || !useQueueCheck()) return;
    getJobList();
  };

  const instanceMap = ref<{ [key: string]: Instance }>({});
  const getInstanceList = async () => {
    const data = await new Instance({ region: store.getters.Region().RegionName }).getInstanceInfoList({
      noprocessing: true,
    });
    data.forEach((d) => {
      instanceMap.value[d.name.toLocaleLowerCase()] = d;
    });
  };

  const toDevelopDetail = (item: Job): void => {
    router.push({
      name: 'pai-develop-detail',
      params: {
        name: item.name,
        ...routeParams.value,
      },
    });
  };

  const getAddress = (item: Job): string => {
    const [role] = item.status.roles || [];
    if (role) {
      const [port] = role.ports || [];
      return port?.access ? port?.access?.host : '-';
    }
    return '-';
  };

  const toAddress = (item: Job): void => {
    const address = getAddress(item);
    if (address && address !== '-') window.open(getAddress(item));
  };

  const getShowSpec = (item: Job): { [key: string]: string } => {
    const sku = instanceMap.value[item.config.roles[0].sku.toLocaleLowerCase()];
    if (sku) {
      const gpu = sku.resources.find((r) => r.resourceName.indexOf('gpu') > -1);
      const cpu = sku.resources.find((r) => r.resourceName.indexOf('cpu') > -1);
      const memory = sku.resources.find((r) => r.resourceName.indexOf('memory') > -1);
      return gpu
        ? {
            '': `GPU: ${gpu?.resourceQuantity || '-'}, CPU: ${cpu?.resourceQuantity || '-'}, ${i18n.t(
              'resource.memory',
            )}: ${memory?.resourceQuantity || '-'}`,
          }
        : {
            '': `CPU: ${cpu?.resourceQuantity || '-'}, ${i18n.t('resource.memory')}: ${
              memory?.resourceQuantity || '-'
            }`,
          };
    }
    return {};
  };

  const develop = ref(null);
  const addDevelopInstance = (): void => {
    develop.value.open();
  };

  const updateDevelop = (item: Job): void => {
    develop.value.init(item);
    develop.value.open();
  };

  const removeDevelop = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.instance')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.instance')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).deleteJob();
          getJobList();
        }
      },
    });
  };

  const stopDevelop = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.stop_c', [i18nLocal.t('resource.instance')]),
      content: {
        text: `${i18nLocal.t('operate.stop_c', [i18nLocal.t('resource.instance')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).stopJob();
          getJobList();
        }
      },
    });
  };

  const startDevelop = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.start_c', [i18nLocal.t('resource.instance')]),
      content: {
        text: `${i18nLocal.t('operate.start_c', [i18nLocal.t('resource.instance')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).startJob();
          getJobList();
        }
      },
    });
  };

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('develop__set').clientHeight >= e.target.scrollHeight - 1) {
      pagination.page += 1;
      if (pagination.pageCount < pagination.page) return;
      state.loading = true;
      await getJobList(pagination, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('develop__set');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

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

    &__sku {
      line-height: 1rem;
    }

    &__content {
      max-height: 90px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }

  .menu {
    &__break {
      word-break: break-all;
    }
  }
</style>
