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
    <template v-if="useQueueCheck()">
      <v-card outlined>
        <v-card-title class="pa-3">
          <BaseFilter1 :default="filters[0]" :filters="filters" @loadData="loadFilterData" />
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
            <v-icon color="success" size="24"> mdi-refresh </v-icon>
          </v-btn>

          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon v-on="on">
                <v-icon color="primary" size="22"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" text @click="bacthStopOrStartJobs(true)">
                    {{ i18n.t('operate.batch_start_c', [i18nLocal.t('tip.job')]) }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="warning" text @click="bacthStopOrStartJobs(false)">
                    {{ i18n.t('operate.batch_stop_c', [i18nLocal.t('tip.job')]) }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" text @click="batchDeleteJobs">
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
          {{ i18nLocal.t(`tip.${meta.type}_image`) }}
        </v-flex>
        <div
          v-if="templateItems.length"
          class="swiper-container swiper-conda mt-3 pr-5"
          :style="{ position: 'relative' }"
        >
          <div class="swiper-wrapper">
            <div v-for="(item, index) in templateItems" :key="index" class="swiper-slide">
              <LLMCard
                :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
                :item="item"
                @createLLm="createJob(item)"
                @openIntro="openIntro(item)"
              />
            </div>
          </div>
          <div class="swiper-button-prev">
            <v-btn icon @click.stop="slidePrev">
              <v-icon size="45">mdi-chevron-left</v-icon>
            </v-btn>
          </div>
          <div class="swiper-button-next">
            <v-btn icon @click.stop="slideNext">
              <v-icon size="45">mdi-chevron-right</v-icon>
            </v-btn>
          </div>
          <div class="d-flex justify-center mt-2">
            <div
              v-for="index in templateItems.length >= 3 ? templateItems.length - 2 : 1"
              :key="index"
              class="point"
              :style="{ backgroundColor: index === (swiper ? swiper.activeIndex + 1 : 1) ? '#5D87FF' : '#EFEFEF' }"
            />
          </div>
        </div>
        <div v-else class="py-5 text-center">{{ i18n.t('data.no_data') }}</div>

        <v-flex class="text--primary text-body-1 mt-3 font-weight-regular">
          {{ i18nLocal.t(`tip.${meta.type}_task`) }}
        </v-flex>

        <LLMIntro ref="intro" />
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
              <a class="text-subtitle-1 font-weight-medium" @click.stop="toLLMDetail(item)">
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
            <div v-for="(role, index) in item.config.roles" :key="index">
              <div class="float-left">
                <BaseLogo
                  class="mr-2"
                  color="textPrimary"
                  default-logo="none"
                  :icon-name="getSku(role, index, item)"
                  :ml="0"
                  :mt="1"
                  :width="20"
                />
              </div>
              <div class="float-left" :style="{ lineHeight: '28px' }">
                {{ getSku(role, index, item) }}
              </div>
              <div class="kubegems__clear-float" />
            </div>
          </template>
          <template #item.framework="{ item }">
            <div class="float-left mr-2">
              <img
                height="20px"
                :src="`${useLogoImage('', item ? item.labels[`pai.kubegems.io/job-template-name`] : '')}`"
              />
            </div>
            <div class="float-left">
              {{ item ? item.labels[`pai.kubegems.io/job-template-name`] : '' }}
            </div>
            <div class="kubegems__clear-float" />
          </template>
          <template #item.model="{ item }">
            <div class="float-left mr-2">
              <img height="20px" :src="`${getModelImage(getModelName(item).toLocaleLowerCase())}`" />
            </div>
            <div class="float-left">
              {{ getModelName(item) }}
            </div>
            <div class="kubegems__clear-float" />
          </template>
          <template #item.action="{ item, index }">
            <v-flex :id="`r-tuning${index}`" class="float-left" />
            <v-menu :attach="`#r-tuning${index}`" left>
              <template #activator="{ on }">
                <v-btn icon small v-on="on">
                  <v-icon color="primary" size="20"> mdi-dots-vertical </v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="pa-2">
                  <v-flex>
                    <v-btn color="primary" small text @click="updateJob(item)">
                      {{ i18n.t('operate.update') }}
                    </v-btn>
                  </v-flex>
                  <v-flex>
                    <v-btn color="error" small text @click="removeJob(item)">
                      {{ i18n.t('operate.delete') }}
                    </v-btn>
                  </v-flex>
                  <v-flex>
                    <v-btn color="primary" small text @click="viewJob(item)">
                      {{ i18n.t('operate.view') }}
                    </v-btn>
                  </v-flex>

                  <v-flex v-if="item.config.paused">
                    <v-btn color="primary" small text @click="startJob(item)">
                      {{ i18nLocal.t('operate.start') }}
                    </v-btn>
                  </v-flex>
                  <v-flex v-else>
                    <v-btn color="warning" small text @click="stopJob(item)">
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
  import { getModelImage } from '@kubegems/extension/icon/helpers';
  import { useMeta, useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import { gpuFilterCondition } from '@kubegems/libs/utils/gpu';
  import { convertStrToNum, deepCopy, sleep } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import Swiper from 'swiper/core';
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job, Role } from '../../api/job';
  import { JobTemplate } from '../../api/jobtemplate';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import { useI18n as useCommonI18n } from '../components/i18n';
  import JobGPUUsageTip from '../components/JobGPUUsageTip.vue';
  import TaskStatusTip from '../task/components/TaskStatusTip.vue';
  import LLMCard from './components/LLMCard.vue';
  import LLMIntro from './components/LLMIntro/index.vue';
  import { useLogoImage } from './hooks/hook';
  import { useI18n } from './i18n';

  import 'swiper/swiper-bundle.css';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const i18nCommonLocal = useCommonI18n();
  const routeParams = useParams();
  const meta = useMeta();

  const kindMap = {
    tuning: 'training',
    inference: 'inference',
  };

  const swiper = ref<Swiper>();
  const templateItems = ref<JobTemplate[]>([]);
  const getTemplateList = async () => {
    const data = await new JobTemplate({ kind: kindMap[meta.value.type] || 'training' }).getTemplateList({
      page: 1,
      size: 1000,
      noprocessing: true,
    });
    templateItems.value = convertResponse2List(data);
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
    getTemplateList();
  });

  const intro = ref<any>(void 0);
  const openIntro = (item) => {
    intro.value.open(item);
  };

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start', width: '300px' },
    { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start' },
    { text: i18nLocal.t('table.model'), value: 'model', align: 'start' },
    { text: i18nLocal.t('table.spec'), value: 'spec', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start', width: '150px' },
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
    getLLMJobList({ page: 1, size: 15, noprocessing: false });
  };

  const getLLMJobList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const labelSelector: any = stringifySelector({
      matchExpressions: [
        {
          key: 'llm-job-type',
          operator: 'in',
          values: [meta.value.type],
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
      kind: kindMap[meta.value.type] || 'training',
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
          if ((new Date() - new Date(item.updatedAt)) / (1000 * 60 * 60) < 24) {
            if (item.gpuUsage) item.gpuUsage.isLow = false;
          }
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
      const { cancel } = useRequest(getLLMJobList, {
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
    getLLMJobList();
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

  const getResources = (role: Role, type: string): { [key: string]: string } => {
    const match = new RegExp('.*-S(\\d+)\\..*').exec(role.sku);
    const sku = role.skuDetails?.resources?.find((res) => {
      if (type === 'gpu') return gpuFilterCondition(res);
      return res.resourceName.indexOf(type) > -1;
    });
    return sku
      ? sku.resourceName === 'volcano.sh/vgpu-memory'
        ? (parseInt(match?.[1] || '0') / 100).toFixed(1)
        : sku.resourceQuantity
      : '';
  };

  const getSku = (role: any, index: number, item: Job) => {
    const count = getResources(role, 'gpu');
    const sku = item?.config?.roles?.[index]?.skuDetails?.resources?.find((r) => gpuFilterCondition(r));
    if (count) return `${sku?.name || '-'} *  ${count}`;
    return '';
  };

  const getModelName = (item: Job) => {
    return JSON.parse(item.annotations[`pai.kubegems.io/job-template-values`] || '{}')?.train?.model || '';
  };

  const stopJob = (item: Job): void => {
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
          getLLMJobList();
        }
      },
    });
  };

  const startJob = (item: Job): void => {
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
          getLLMJobList();
        }
      },
    });
  };

  const removeJob = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('tip.job')])} ${item.name}`,
        type: 'delete',
        name: item.name,
        warning: i18nLocal.t('tip.warn_text'),
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).deleteJob();
          await sleep(500);
          getLLMJobList();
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
        getLLMJobList();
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
        getLLMJobList();
      },
    });
  };

  const yaml = ref(null);
  const yamlPanel = ref<any>(null);
  const viewJob = (item: Job): void => {
    yaml.value = item.raw;
    yamlPanel.value.open();
  };

  const toLLMDetail = (item: Job) => {
    router.push({
      name: `pai-llm-${meta.value.type}-detail`,
      params: {
        ...routeParams.value,
        name: item.name,
      },
      query: {
        kind: meta.value.type,
      },
    });
  };

  const createJob = (item: JobTemplate) => {
    router.push({
      name: 'pai-llm-create',
      params: {
        ...routeParams.value,
        name: item.name,
        kind: meta.value.type,
      },
      query: {
        kind: meta.value.type,
      },
    });
  };

  const updateJob = (item: Job) => {
    router.push({
      name: 'pai-llm-update',
      params: {
        ...routeParams.value,
        name: item?.labels?.[`pai.kubegems.io/job-template-name`] || '',
        id: item.name,
        kind: meta.value.type,
      },
      query: {
        kind: meta.value.type,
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
