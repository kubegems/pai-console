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
    <template v-if="useQueueCheck()">
      <v-card outlined>
        <v-card-title class="pa-3">
          <BaseFilterNew :default="filters[0]" :filters="filters" @loadData="loadFilterData" />
          <v-switch
            v-model="filterCreator"
            class="ml-3"
            hide-details
            inset
            :label="i18nLocal.t('tip.view_my')"
            @change="filterCreatorChanged"
          />
          <v-spacer />

          <v-btn icon @click="refresh">
            <BaseIcon color="success" height="24px" icon="tabler:refresh" width="24px" />
          </v-btn>

          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon v-on="on">
                <BaseIcon color="primary" height="22px" icon="tabler:dots-vertical" width="22px" />
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" text @click="bacthStopOrStartJobs(true)">
                    <BaseIcon class="mr-1" color="primary" height="22px" icon="tabler:player-play" width="22px" />
                    {{ i18n.t('operate.batch_start_c', [i18nLocal.t('tip.job')]) }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="warning" text @click="bacthStopOrStartJobs(false)">
                    <BaseIcon class="mr-1" color="warning" height="22px" icon="tabler:player-pause" width="22px" />
                    {{ i18n.t('operate.batch_stop_c', [i18nLocal.t('tip.job')]) }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" text @click="batchDeleteJobs">
                    <BaseIcon
                      class="mr-1"
                      color="error"
                      height="22px"
                      icon="tabler:square-rounded-minus"
                      width="22px"
                    />
                    {{ i18n.t('operate.batch_delete_c', [i18nLocal.t('tip.job')]) }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-card-title>
      </v-card>

      <div>
        <v-flex class="text--primary text-body-1 mt-6 font-weight-regular d-flex">
          {{ i18nLocal.t('tip.tuning_image') }}
        </v-flex>
        <div
          v-if="tuningTemplateItems.length"
          class="swiper-container swiper-conda mt-3 pr-5"
          :style="{ position: 'relative' }"
        >
          <div class="swiper-wrapper">
            <div v-for="(item, index) in tuningTemplateItems" :key="index" class="swiper-slide">
              <TuningCard
                :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
                :item="item"
                @createTuningImage="createTuningImage(item)"
                @openIntro="openIntro(item)"
              />
            </div>
          </div>
          <div class="swiper-button-prev">
            <v-btn icon @click.stop="slidePrev">
              <BaseIcon height="45px" icon="tabler:chevron-left" width="45px" />
            </v-btn>
          </div>
          <div class="swiper-button-next">
            <v-btn icon @click.stop="slideNext">
              <BaseIcon height="45px" icon="tabler:chevron-right" width="45px" />
            </v-btn>
          </div>
          <div class="d-flex justify-center mt-2">
            <div
              v-for="index in tuningTemplateItems.length >= 3 ? tuningTemplateItems.length - 2 : 1"
              :key="index"
              class="point"
              :style="{ backgroundColor: index === (swiper ? swiper.activeIndex + 1 : 1) ? '#5D87FF' : '#EFEFEF' }"
            />
          </div>
        </div>
        <div v-else class="py-5 text-center">{{ i18n.t('data.no_data') }}</div>

        <v-flex class="text--primary text-body-1 mt-3 font-weight-regular">
          {{ i18nLocal.t('tip.tuning_task') }}
        </v-flex>

        <TuningIntro ref="intro" />
      </div>

      <v-card class="mt-3 pa-4" outlined>
        <v-data-table
          disable-sort
          :headers="headers"
          hide-default-footer
          item-key="name"
          :items="pagination.items"
          :items-per-page="pagination.size"
          :no-data-text="i18n.t('data.no_data')"
          :page.sync="pagination.page"
          show-select
          @item-selected="selected"
          @toggle-select-all="toggleSelectAll"
        >
          <template #item.name="{ item }">
            <div class="d-flex">
              <a class="text-subtitle-1 font-weight-medium" @click.stop="toTuningDetail(item)">
                {{ item.displayName || item.name }}
              </a>
              <JobGPUUsageTip
                v-if="item.gpuUsage && item.gpuUsage.isLow && getStatus(item) === 'Running'"
                :gpu="item.gpuUsage"
              >
                <template #trigger>
                  <div
                    class="mt-1 ml-1 grey pa-1 text-caption warning--text"
                    :style="{ borderRadius: '3px', lineHeight: '14px' }"
                  >
                    {{ i18nCommonLocal.t('tip.gpu_usage_low') }}
                  </div>
                </template>
              </JobGPUUsageTip>
            </div>
            <v-menu
              v-if="item.description.length > 45"
              :close-delay="200"
              max-width="300"
              min-width="80"
              nudge-right="20px"
              nudge-top="-20px"
              open-on-hover
              top
            >
              <template #activator="{ on }">
                <div class="text-body-2 text--secondary" v-on="on">
                  {{ item.description ? `${item.description.substring(0, 45)}...` : '-' }}
                </div>
              </template>
              <v-card>
                <v-card-text class="pa-3 text-body-2"> {{ item.description || '-' }} </v-card-text>
              </v-card>
            </v-menu>
            <div v-else class="text-body-2 text--secondary"> {{ item.description || '-' }} </div>
          </template>
          <template #item.status="{ item, index }">
            <BaseStatus
              v-if="['Running', 'Paused', 'Completed'].indexOf(getStatus(item)) > -1"
              :bg-color="POD_STATUS_COLOR[getStatus(item)]"
              :status="getStatus(item) || 'Unknown'"
            />
            <TaskStatusTip
              v-else
              :job="item"
              :top="pagination.size - index <= 5 || (pagination.items.length <= 5 && index >= 1)"
            >
              <template #trigger>
                <BaseStatus
                  :bg-color="POD_STATUS_COLOR[getStatus(item)]"
                  :flashing="['Queued', 'Pending', 'InDelete'].indexOf(getStatus(item)) > -1"
                  :status="getStatus(item) || 'Unknown'"
                />
                <div class="text-body-2 text--secondary pl-5">
                  {{
                    item.status.message && item.status.message.length > 50
                      ? `${item.status.message.substr(0, 50)} ...`
                      : item.status.message || ''
                  }}
                </div>
              </template>
            </TaskStatusTip>
          </template>
          <template #item.spec="{ item }">
            <div v-for="(role, index) in item.status.roles" :key="index">
              <div class="float-left">
                <BaseCollapseChips
                  :chips="[getSku(role, index, item)]"
                  :icon="role.name === 'master' ? 'tabler:square-rounded-letter-m' : 'tabler:square-rounded-letter-w'"
                  single-line
                />
              </div>
              <div class="kubegems__clear-float" />
            </div>
          </template>
          <template #item.framework="{ item }">
            {{ item ? item.annotations['tuning_params_schema'] : '' }}
          </template>
          <template #item.action="{ item, index }">
            <v-btn class="mx-1" color="primary" icon small @click.stop="updateTuningJob(item)">
              <BaseIcon color="primary" height="20px" icon="tabler:pencil" width="20px" />
            </v-btn>
            <v-btn class="mx-1" color="error" icon small @click.stop="removeTuningJob(item)">
              <BaseIcon color="error" height="20px" icon="tabler:trash" width="20px" />
            </v-btn>

            <v-flex :id="`r-tuning${index}`" class="float-left" />
            <v-menu :attach="`#r-tuning${index}`" left>
              <template #activator="{ on }">
                <v-btn icon small v-on="on">
                  <BaseIcon color="primary" height="20px" icon="tabler:dots-vertical" width="20px" />
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="pa-2">
                  <v-flex>
                    <v-btn color="primary" small text @click="viewTuningJob(item)">
                      {{ i18n.t('operate.view') }}
                    </v-btn>
                  </v-flex>

                  <v-flex v-if="item.config.paused">
                    <v-btn color="primary" small text @click="startTuningJob(item)">
                      {{ i18nLocal.t('operate.start') }}
                    </v-btn>
                  </v-flex>
                  <v-flex v-else>
                    <v-btn color="warning" small text @click="stopTuningJob(item)">
                      {{ i18nLocal.t('operate.stop') }}
                    </v-btn>
                  </v-flex>
                </v-card-text>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>

        <BasePagination
          v-if="pagination.pageCount > 1"
          v-model="pagination.page"
          :page-count="pagination.pageCount"
          :size="pagination.size"
          @changepage="pageChange"
          @changesize="sizeChange"
        />
      </v-card>
    </template>

    <BaseQueuePremission v-else />
    <ResourceYaml ref="yamlPanel" :item="yaml" />
  </v-container>
</template>

<script lang="ts" setup>
  import { Tenant } from '@kubegems/api/typed/tenant';
  import { convertResponse2List, convertResponse2Pagination } from '@kubegems/api/utils';
  import ResourceYaml from '@kubegems/components/logicComponents/ResourceYaml.vue';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import { convertStrToNum, deepCopy, sleep } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import Swiper from 'swiper/core';
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job } from '../../api/job';
  import { JobTemplate } from '../../api/jobtemplate';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import { useI18n as useCommonI18n } from '../components/i18n';
  import JobGPUUsageTip from '../components/JobGPUUsageTip.vue';
  import TaskStatusTip from '../task/components/TaskStatusTip.vue';
  import TuningCard from './components/TuningCard.vue';
  import TuningIntro from './components/TuningIntro/index.vue';
  import { useI18n } from './i18n';

  import 'swiper/swiper-bundle.css';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const i18nCommonLocal = useCommonI18n();
  const routeParams = useParams();

  const swiper = ref<Swiper>();
  const tuningTemplateItems = ref<JobTemplate[]>([]);
  const getTuningTemplateList = async () => {
    const data = await new JobTemplate({ kind: 'training' }).getTemplateList({
      page: 1,
      size: 1000,
      noprocessing: true,
    });
    tuningTemplateItems.value = convertResponse2List(data);
    await sleep(200);
    swiper.value = new Swiper('.swiper-conda', {
      slidesPerView: 3,
      loopFillGroupWithBlank: true,
      pagination: {
        el: '.swiper-pagination',
        type: 'fraction',
      },
      autoplay: {
        delay: 10000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      loop: false,
    });
  };

  const slidePrev = () => {
    swiper.value?.slidePrev();
  };
  const slideNext = () => {
    swiper.value?.slideNext();
  };

  onMounted(() => {
    if (!usePreCheck() || !useQueueCheck()) return;
    getTuningTemplateList();
  });

  const intro = ref<any>(void 0);
  const openIntro = (item) => {
    intro.value.open(item);
  };

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start', width: '350px' },
    { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start' },
    { text: i18nLocal.t('table.model'), value: 'model', align: 'start' },
    { text: i18nLocal.t('table.spec'), value: 'spec', align: 'start' },
    { text: i18nLocal.t('table.creator'), value: 'creator', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 120 },
  ];

  let pagination: Pagination<Job> = reactive<Pagination<Job>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
    phase: '',
    creator: '',
    noprocessing: false,
  });

  const filterCreator = ref(false);
  const filterCreatorChanged = (): void => {
    getTuningList({ page: 1, size: 15, noprocessing: false });
  };

  const getTuningList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const labelSelector: any = stringifySelector({
      matchExpressions: [
        {
          key: 'training_type',
          operator: 'in',
          values: ['tuning'],
        },
      ],
    });
    const data = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobList({
      page: params.page,
      size: params.size,
      search: params.search || '',
      kind: 'training',
      phase: params.phase || '',
      creator: filterCreator.value ? store.state.User.Username : params.creator || '',
      noprocessing: params.noprocessing,
      'label-selector': labelSelector,
    });
    pagination = Object.assign(pagination, convertResponse2Pagination(data));

    new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    })
      .getJobGPUUsageMetrics(pagination.items.map((item) => `${store.getters.Tenant().TenantName}-${item.name}`))
      .then((data) => {
        pagination.items.forEach((item) => {
          item.gpuUsage = data[`${item.tenant}-${item.name}`];
        });
        pagination.items = pagination.items.slice();
      });
  };

  const filters = ref([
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
    { text: i18nLocal.t('filter.creator'), value: 'creator', items: [] },
  ]);
  const getTenantUser = async () => {
    const data = await new Tenant({ ID: store.getters.Tenant().ID }).getUserList({
      page: 1,
      size: 1000,
      noprocessing: true,
    });
    const userItems = convertResponse2List(data).map((u) => {
      return { text: u.Username, value: u.Username, parent: 'creator' };
    });
    filters.value[2].items = userItems;
  };
  const loadFilterData = () => {
    if (filters.value[2].items.length === 0) {
      getTenantUser();
    }
  };

  const query = useQuery();
  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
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
      if (newValue.value.creator) {
        pagination.creator = newValue.value.creator;
      } else {
        pagination.creator = '';
      }
      if (!usePreCheck() || !useQueueCheck()) return;
      pagination = Object.assign(pagination, convertStrToNum(query.value));
      if (_cancel) _cancel();
      const { cancel } = useRequest(getTuningList, {
        pollingInterval: 1000 * 30,
        onSuccess: () => {
          pagination.noprocessing = true;
        },
      });
      _cancel = cancel;
    },
    {
      deep: true,
      immediate: true,
    },
  );
  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  const refresh = () => {
    if (!usePreCheck() || !useQueueCheck()) return;
    pagination.noprocessing = false;
    getTuningList();
  };

  const pageChange = (page: number): void => {
    pagination.noprocessing = false;
    pagination.page = page;
    router.replace({
      query: { ...query.value, page: pagination.page.toString(), size: pagination.size.toString() },
    });
  };

  const sizeChange = (size: number): void => {
    pagination.noprocessing = false;
    pagination.page = 1;
    pagination.size = size;
    router.replace({
      query: { ...query.value, page: pagination.page.toString(), size: pagination.size.toString() },
    });
  };

  const getStatus = (item: Job): string => {
    if (item.deletedAt) {
      return 'InDelete';
    }
    return item.status.state.phase;
  };

  const getSku = (role: any, index: number, item: Job) => {
    const replicas = item?.config?.roles?.[index]?.replicas || 1;
    if (role?.resources?.limits) {
      return `${role?.resources?.limits?.cpu || ''}C${role?.resources?.limits?.memory || ''} * ${replicas}`.replaceAll(
        'i',
        '',
      );
    } else {
      return item?.config?.roles?.[index]?.sku;
    }
  };

  const stopTuningJob = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.stop_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18nLocal.t('operate.stop_c', [i18nLocal.t('tip.job')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).stopJob();
          getTuningList();
        }
      },
    });
  };

  const startTuningJob = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.start_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18nLocal.t('operate.start_c', [i18nLocal.t('tip.job')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).startJob();
          getTuningList();
        }
      },
    });
  };

  const removeTuningJob = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('tip.job')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).deleteJob();
          await sleep(500);
          getTuningList();
        }
      },
    });
  };

  const selectedJobList = ref<Job[]>([]);
  const toggleSelectAll = (params: { items: Job[]; value: boolean }): void => {
    if (params.value) {
      selectedJobList.value = deepCopy(params.items);
    } else {
      selectedJobList.value = [];
    }
  };
  const selected = (params: { item: Job; value: boolean }): void => {
    const index = selectedJobList.value.findIndex((u) => {
      return u.name === params.item.name;
    });
    if (params.value) {
      if (index === -1) selectedJobList.value.push(params.item);
    } else {
      if (index > -1) selectedJobList.value.splice(index, 1);
    }
  };

  const batchDeleteJobs = (): void => {
    if (selectedJobList.value.length === 0) {
      store.commit('SET_SNACKBAR', {
        text: i18n.t('tip.batch_select_c', [i18nLocal.t('tip.job')]),
        color: 'warning',
      });
      return;
    }
    const resources: string[] = selectedJobList.value.map((c: Job) => c.name);
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.batch_delete_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${resources.join(',')}`,
        type: 'batch_delete',
        one: resources.length === 1 ? resources[0] : undefined,
        status: {},
        tip: `${i18n.t('operate.delete')}`,
      },
      param: {},
      doFunc: async (): Promise<void> => {
        for (const index in selectedJobList.value) {
          const model = selectedJobList.value[index];
          try {
            await new Job(model).deleteJob();
            store.commit('SET_CONFIRM_STATUS', {
              key: model.name,
              value: true,
            });
          } catch {
            store.commit('SET_CONFIRM_STATUS', {
              key: model.name,
              value: false,
            });
          }
        }
        getTuningList();
      },
    });
  };

  const bacthStopOrStartJobs = (toStart = true): void => {
    const filteredJobList = selectedJobList.value.filter((j) => {
      return j.config.paused === toStart;
    });
    if (filteredJobList.length === 0) {
      if (toStart) {
        store.commit('SET_SNACKBAR', {
          text: i18nLocal.t('tip.batch_select_stop_c', [i18nLocal.t('tip.job')]),
          color: 'warning',
        });
        return;
      } else {
        store.commit('SET_SNACKBAR', {
          text: i18nLocal.t('tip.batch_select_start_c', [i18nLocal.t('tip.job')]),
          color: 'warning',
        });
        return;
      }
    }
    const resources: string[] = filteredJobList.map((j: Job) => j.name);
    store.commit('SET_CONFIRM', {
      title: toStart ? i18n.t('operate.batch_start') : i18n.t('operate.batch_stop'),
      content: {
        text: `${resources.join(',')}`,
        type: 'batch_delete',
        one: resources.length === 1 ? resources[0] : undefined,
        status: {},
        tip: toStart ? i18nLocal.t('operate.start') : i18nLocal.t('operate.stop'),
      },
      param: {},
      doFunc: async (): Promise<void> => {
        for (const index in filteredJobList) {
          const model = filteredJobList[index];
          try {
            if (toStart) await new Job(model).startJob();
            else await new Job(model).stopJob();
            store.commit('SET_CONFIRM_STATUS', {
              key: model.name,
              value: true,
            });
          } catch {
            store.commit('SET_CONFIRM_STATUS', {
              key: model.name,
              value: false,
            });
          }
        }
        getTuningList();
      },
    });
  };

  const yaml = ref(null);
  const yamlPanel = ref(null);
  const viewTuningJob = (item: Job): void => {
    yaml.value = item.raw;
    yamlPanel.value.open();
  };

  const toTuningDetail = (item: Job) => {
    router.push({
      name: 'pai-tuning-detail',
      params: {
        ...routeParams.value,
        name: item.name,
      },
    });
  };

  const createTuningImage = (item: JobTemplate) => {
    router.push({
      name: 'pai-tuning-create',
      params: {
        ...routeParams.value,
        name: item.name,
      },
    });
  };
</script>

<style lang="scss" scoped>
  .point {
    width: 8px;
    height: 8px;
    background-color: #efefef;
    border-radius: 8px;
    margin-right: 4px;
    margin-left: 4px;
  }
</style>

<style>
  .swiper-button-next:after,
  .swiper-rtl .swiper-button-prev:after {
    content: '';
  }
  .swiper-button-prev:after,
  .swiper-rtl .swiper-button-next:after {
    content: '';
  }

  .swiper-button-prev,
  .swiper-button-next {
    display: none;
  }

  .swiper-container:hover .swiper-button-prev {
    display: flex;
  }
  .swiper-container:hover .swiper-button-next {
    display: flex;
  }
</style>
