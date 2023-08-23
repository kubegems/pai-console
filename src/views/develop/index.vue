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
    <v-card v-if="useQueueCheck()">
      <v-card-title class="py-4">
        <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />
        <v-switch
          v-model="filterCreator"
          class="ml-3"
          hide-details
          :label="i18nLocal.t('tip.view_my')"
          @change="filterCreatorChanged"
        />
        <v-spacer />
        <v-menu left>
          <template #activator="{ on }">
            <v-btn icon>
              <v-icon color="primary" v-on="on"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="primary" text @click="addDevelopJob">
                  <v-icon left>mdi-plus-box</v-icon>
                  {{ i18n.t('operate.create_c', [i18nLocal.t('resource.im')]) }}
                </v-btn>
              </v-flex>
              <v-flex>
                <v-btn color="error" text @click="batchDeleteJobs">
                  <v-icon left>mdi-minus-box</v-icon>
                  {{ i18n.t('operate.batch_delete_c', [i18nLocal.t('resource.instance')]) }}
                </v-btn>
              </v-flex>
            </v-card-text>
          </v-card>
        </v-menu>
      </v-card-title>
      <v-data-table
        class="mx-4"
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
          <div class="float-left table__div">
            <BaseLogo
              class="mr-2"
              :color="store.state.ThemeColor"
              default-logo="none"
              :icon-name="getIcon(item)"
              :ml="0"
              :mt="1"
              :width="30"
            />
          </div>
          <div class="float-left">
            <div>
              <a class="text-subtitle-2" @click.stop="toDevelopJobDetail(item)">
                {{ item.name }}
              </a>
            </div>
            <div class="text-caption kubegems__text"> {{ item.description || '-' }} </div>
          </div>
          <div class="kubegems__clear-float" />
        </template>
        <template #item.status="{ item, index }">
          <BaseStatus
            v-if="item.status.state.phase === 'Running'"
            :bg-color="POD_STATUS_COLOR[item.status.state.phase]"
            :status="item.status.state.phase || 'Unknown'"
          />
          <TaskStatusTip
            v-else
            :job="item"
            :top="pagination.size - index <= 5 || (pagination.items.length <= 5 && index >= 1)"
          >
            <template #trigger>
              <BaseStatus
                :bg-color="POD_STATUS_COLOR[item.status.state.phase]"
                :flashing="['Queued', 'Pending'].indexOf(item.status.state.phase) > -1"
                :status="item.status.state.phase || 'Unknown'"
              />
            </template>
          </TaskStatusTip>
        </template>
        <template #item.spec="{ item }">
          <BaseCollapseChips :chips="getSpecs(item.config.roles) || {}" icon="mdi-label-variant" single-line />
        </template>
        <template #item.gpu="{ item }">
          <BaseCollapseChips
            :chips="getGpus(item.config.roles) || {}"
            force-show
            icon="mdi-expansion-card"
            single-line
          />
        </template>
        <template #item.lastStartupAt="{ item, index }">
          <History :job="item" :top="pagination.size - index <= 5 || (pagination.items.length <= 5 && index >= 1)">
            <template #trigger>
              {{ getLastTriggerTime(item) || moment(item.createdAt, 'YYYY-MM-DDTHH:mm:ssZ').format('lll') }}
            </template>
          </History>
        </template>
        <template #item.duration="{ item, index }">
          <Duration :job="item" :top="pagination.size - index <= 5 || (pagination.items.length <= 5 && index >= 1)">
            <template #trigger>
              {{ getLastDurationTime(item) || '0' }}
            </template>
          </Duration>
        </template>
        <template #item.address="{ item }">
          <v-chip v-for="(port, index) in getAddresses(item)" :key="index" color="primary" small>
            {{ port && port.access && port.access.host ? port.access.host : '' }}
            <v-btn color="white" icon small @click="toAddress(port)">
              <v-icon right small>mdi-open-in-new</v-icon>
            </v-btn>
          </v-chip>
        </template>
        <template #item.updateAt="{ item }">
          {{ moment(item.updatedAt, 'YYYY-MM-DDTHH:mm:ssZ').format('lll') }}
        </template>
        <template #item.action="{ item, index }">
          <v-flex :id="`r-task${index}`" />
          <v-menu :attach="`#r-task${index}`" left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex v-if="item.config.paused">
                  <v-btn color="primary" small text @click="updateDevelopJob(item)">
                    {{ i18n.t('operate.edit') }}
                  </v-btn>
                </v-flex>
                <v-flex v-if="item.config.paused">
                  <v-btn color="primary" small text @click="startDevelopJob(item)">
                    {{ i18nLocal.t('operate.start') }}
                  </v-btn>
                </v-flex>
                <v-flex v-else>
                  <v-btn color="warning" small text @click="stopDevelopJob(item)">
                    {{ i18nLocal.t('operate.stop') }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" small text @click="removeDevelopJob(item)">
                    {{ i18n.t('operate.delete') }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </template>
      </v-data-table>

      <BasePagination
        v-if="pagination.pageCount >= 1"
        v-model="pagination.page"
        :page-count="pagination.pageCount"
        :size="pagination.size"
        @changepage="pageChange"
        @changesize="sizeChange"
        @loaddata="getDevelopJobList"
      />
    </v-card>

    <BaseQueuePremission v-else />

    <DevelopForm ref="task" @refresh="getDevelopJobList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { Tenant } from '@kubegems/api/typed/tenant';
  import { convertResponse2List, convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import { deepCopy, formatDuring, sleep } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Instance } from '../../api/instance';
  import { Job, Port, Role } from '../../api/job';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import Duration from '../task/components/Duration.vue';
  import History from '../task/components/History.vue';
  import TaskStatusTip from '../task/components/TaskStatusTip.vue';
  import DevelopForm from './components/DevelopForm/index.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const router = useRouter();
  const store = useStore();
  const routeParams = useParams();

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.spec'), value: 'spec', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: i18nLocal.t('table.address'), value: 'address', align: 'start' },
    { text: i18nLocal.t('table.creator'), value: 'creator', align: 'start' },
    { text: i18nLocal.t('table.update_at'), value: 'updateAt', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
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
    getDevelopJobList({ page: 1, size: 10, noprocessing: false });
  };

  const getDevelopJobList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobList({
      page: params.page,
      size: params.size,
      search: params.search || '',
      kind: 'modeling',
      phase: params.phase || '',
      creator: filterCreator.value ? store.state.User.Username : params.creator || '',
      noprocessing: params.noprocessing,
    });
    pagination = Object.assign(pagination, convertResponse2Pagination(data));

    pagination.items = pagination.items.slice();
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
      if (_cancel) _cancel();
      const { cancel } = useRequest(getDevelopJobList, {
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
  onMounted(() => {
    getTenantUser();
  });

  const refresh = () => {
    if (!usePreCheck() || !useQueueCheck()) return;
    pagination.noprocessing = false;
    getDevelopJobList();
  };

  const pageChange = (page: number): void => {
    pagination.noprocessing = false;
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.noprocessing = false;
    pagination.page = 1;
    pagination.size = size;
  };

  const toDevelopJobDetail = (item: Job): void => {
    router.push({
      name: 'pai-develop-detail',
      params: {
        name: item.name,
        ...routeParams.value,
      },
    });
  };

  const getAddresses = (item: Job): Port[] => {
    const [role] = item.status.roles || [];
    if (role) {
      return role.ports;
    }
    return [];
  };

  const toAddress = (item: any): void => {
    window.open(item?.access?.host || '');
  };

  const getGpus = (roles: Role[]): { text: string; value: string }[] => {
    let gpus = [];
    roles.forEach((r) => {
      const sku = r.skuDetails?.resources?.find((res) => {
        return res.resourceName.indexOf('gpu') > -1;
      });
      gpus = gpus.concat(
        Array.from({ length: r.replicas }, () => {
          return {
            value: sku?.name?.replaceAll('-', ' '),
            text: sku?.resourceQuantity ? `${sku.resourceQuantity} ${i18nLocal.t('tip.core')}` : '-',
          };
        }),
      );
    });

    return gpus;
  };

  const getSpecs = (roles: Role[]): string[] => {
    return roles.map((r) => {
      return r.sku;
    });
  };

  const getLastTriggerTime = (item: Job): string => {
    let [history] = item.status?.history || [];
    if (item.status.state.phase === 'Completed') {
      history = item.status.state;
    }
    if (history) {
      return history.startTimestamp ? moment(history.startTimestamp, 'YYYY-MM-DDTHH:mm:ssZ').format('lll') : void 0;
    }
    return void 0;
  };

  const getLastDurationTime = (item: Job): string => {
    let [history] = item.status?.history || [];
    if (item.status.state.phase === 'Completed') {
      history = item.status.state;
    }
    if (history) {
      const s = new Date(history.startTimestamp || new Date());
      const e = item.status.state.phase === 'Running' ? new Date() : new Date(history.finishTimestamp || new Date());
      return formatDuring((e as any) - (s as any));
    }
    return '0';
  };

  const task = ref(null);
  const addDevelopJob = (): void => {
    task.value.open();
  };

  const updateDevelopJob = (item: Job): void => {
    task.value.init(item);
    task.value.open();
  };

  const stopDevelopJob = (item: Job): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.stop_c', [i18nLocal.t('resource.task')]),
      content: {
        text: `${i18nLocal.t('operate.stop_c', [i18nLocal.t('resource.task')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Job(param.item).stopJob();
          getDevelopJobList();
        }
      },
    });
  };

  const startDevelopJob = (item: Job): void => {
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
          getDevelopJobList();
        }
      },
    });
  };

  const removeDevelopJob = (item: Job): void => {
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
          await sleep(500);
          getDevelopJobList();
        }
      },
    });
  };

  const selectedJobList = ref<Job[]>([]);
  const toggleSelectAll = (params: { items: Instance[]; value: boolean }): void => {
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
        getDevelopJobList();
      },
    });
  };

  const getIcon = (item: Job): string => {
    if (item.annotations?.['pai.kubegems.io/im-type'] === 'jupyter') return 'jupyter';
    if (item.annotations?.['pai.kubegems.io/im-type'] === 'code-server') return 'vscode';
    const image = item.config.roles[0]?.image;
    if (image?.indexOf('jupyter') > -1) return 'jupyter';
    if (image?.indexOf('code-server') > -1) return 'vscode';
    return 'mdi:graphql';
  };
</script>

<style lang="scss" scoped>
  .table {
    &__div {
      margin-top: 2px;
    }
  }
</style>
