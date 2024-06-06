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
  <v-card class="pa-4 mt-3" outlined>
    <v-data-table
      disable-sort
      :headers="headers"
      hide-default-footer
      item-key="name"
      :items="pagination.items"
      :items-per-page="pagination.size"
      :no-data-text="i18n.t('data.no_data')"
      :page.sync="pagination.page"
    >
      <template #item.startAt="{ item }">
        {{ moment(item.startTimestamp).format('YYYY-MM-DD HH:mm:ss') }}
      </template>
      <template #item.status="{ item }">
        <BaseStatus
          :bg-color="getColor(item)"
          :flashing="['Succeeded', 'Stopped', 'Paused'].indexOf(item.phase) === -1"
          :status="item.phase || 'Unknown'"
        />
      </template>
      <template #item.name="{ item }">
        {{ item.name }}
        <v-btn
          v-if="item.phase !== 'Succeeded' && item.phase !== 'Stopped' && item.podStatus === 'Running'"
          color="primary"
          icon
          small
          @click="openContainerLog(item)"
        >
          <v-icon class="mr-1" color="primary" size="20">mdi-file-document-outline</v-icon>
        </v-btn>
      </template>
      <template #item.duration="{ item }">
        {{ getDurationTime(item) }}
      </template>
      <template #item.action="{ item, index }">
        <v-flex :id="`r-asynctask${index}`" class="float-left" />
        <v-menu :attach="`#r-asynctask${index}`" left>
          <template #activator="{ on }">
            <v-btn icon small v-on="on">
              <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="primary" small text @click="updateAsyncTask(item)">
                  {{ i18n.t('operate.update') }}
                </v-btn>
              </v-flex>
              <v-flex>
                <v-btn color="error" small text @click="removeAsyncTask(item)">
                  {{ i18n.t('operate.delete') }}
                </v-btn>
              </v-flex>
              <v-flex v-if="item.phase === 'Stopped' || item.phase === 'Paused'">
                <v-btn color="primary" small text @click="startAsyncTask(item)">
                  {{ i18n.t('operate.start') }}
                </v-btn>
              </v-flex>
              <v-flex v-else-if="item.phase === 'Succeeded'">
                <v-btn color="primary" small text @click="restartAsyncTask(item)">
                  {{ i18n.t('operate.restart') }}
                </v-btn>
              </v-flex>
              <v-flex v-else>
                <v-btn color="warning" small text @click="stopAsyncTask(item)">
                  {{ i18n.t('operate.stop') }}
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

    <AsyncTaskForm ref="asyncTaskForm" :region="new Region({ name: set.region })" @refresh="getAsyncTaskList" />
    <ContainerLog ref="containerLog" :config="config" />
    <SyncTask ref="syncTask" :set="set" @refresh="getAsyncTaskList" />
  </v-card>
</template>

<script lang="ts" setup>
  import { Pod } from '@kubegems/api/typed/pod';
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import ContainerLog from '@kubegems/components/logicComponents/ContainerLog.vue';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import { formatDuring } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Region } from '../../../../api/region';
  import { AsyncTask } from '../../../../api/task';
  import { Workspace } from '../../../../api/workspace';
  import AsyncTaskForm from '../../../async-task/components/AsyncTaskForm.vue';
  import { useI18n as taskI18n } from '../../../async-task/i18n';
  import SyncTask from './SyncTask.vue';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18n = useGlobalI18n();
  const i18nTask = taskI18n();
  const store = useStore();

  const headers = [
    { text: i18nTask.t('table.name'), value: 'name', align: 'start' },
    { text: i18nTask.t('table.kind'), value: 'kind', align: 'start' },
    { text: i18nTask.t('table.storage_kind'), value: 'storageSetKind', align: 'start' },
    { text: i18nTask.t('table.status'), value: 'status', align: 'start' },
    { text: i18nTask.t('table.creator'), value: 'creator', align: 'start' },
    { text: i18nTask.t('table.start_at'), value: 'startAt', align: 'start' },
    { text: i18nTask.t('table.duration'), value: 'duration', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 120 },
  ];

  let pagination: Pagination<AsyncTask> = reactive<Pagination<AsyncTask>>({
    page: 1,
    size: 15,
    items: [],
    pageCount: 0,
    search: '',
    noprocessing: false,
  });

  const getAsyncTaskList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const requestParams = {
      page: params.page,
      size: params.size,
      noprocessing: params.noprocessing,
      search: `${props.set?.name}`,
      'storageset-kinds': props.set?.kind,
    };

    const data = await new AsyncTask({
      region: props.set?.region,
      tenant: props.set?.tenant,
    }).getTaskList(requestParams);

    pagination = Object.assign(pagination, convertResponse2Pagination(data));
  };

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        if (_cancel) _cancel();
        const { cancel } = useRequest(getAsyncTaskList, {
          pollingInterval: 1000 * 30,
          onSuccess: () => {
            pagination.noprocessing = true;
          },
        });
        _cancel = cancel;
      }
    },
    { deep: true, immediate: true },
  );
  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  const pageChange = (page: number): void => {
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.page = 1;
    pagination.size = size;
  };

  const getColor = (item: AsyncTask) => {
    switch (item.phase) {
      case 'Succeeded':
        return 'var(--success-color)';
      case 'Stopped':
      case 'Paused':
        return '#e3e3e3';
      default:
        return 'var(--warning-color)';
    }
  };

  const getDurationTime = (item: AsyncTask): string => {
    if (item.phase === 'Succeeded') {
      const s = new Date(item.startTimestamp);
      const e = new Date(item.completionTimestamp);
      return formatDuring((e as any) - (s as any));
    }
    return '--';
  };

  const stopAsyncTask = (item: AsyncTask): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.stop_c', [i18nTask.t('resource.async_task')]),
      content: {
        text: `${i18n.t('operate.stop_c', [i18nTask.t('resource.async_task')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new AsyncTask({ ...param.item, region: props.set?.region }).controlTask('stop');
          getAsyncTaskList();
        }
      },
    });
  };

  const restartAsyncTask = (item: AsyncTask): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.restart_c', [i18nTask.t('resource.async_task')]),
      content: {
        text: `${i18n.t('operate.restart_c', [i18nTask.t('resource.async_task')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new AsyncTask({ ...param.item, region: props.set?.region }).controlTask('restart');
          getAsyncTaskList();
        }
      },
    });
  };

  const startAsyncTask = (item: AsyncTask): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.start_c', [i18nTask.t('resource.async_task')]),
      content: {
        text: `${i18n.t('operate.start_c', [i18nTask.t('resource.async_task')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new AsyncTask({ ...param.item, region: props.set?.region }).controlTask('start');
          getAsyncTaskList();
        }
      },
    });
  };

  const removeAsyncTask = (item: AsyncTask): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nTask.t('resource.async_task')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nTask.t('resource.async_task')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new AsyncTask({ ...param.item, region: props.set?.region }).removeTask();
          getAsyncTaskList();
        }
      },
    });
  };

  const syncTask = ref<any>(void 0);
  const asyncTaskForm = ref<any>(void 0);
  const updateAsyncTask = (item: AsyncTask): void => {
    if (item.kind === 'CopyData') {
      syncTask.value.init(item);
      syncTask.value.open();
    } else {
      asyncTaskForm.value.init(item);
      asyncTaskForm.value.open();
    }
  };

  const containerLog = ref<any>(void 0);
  const openContainerLog = async (item: AsyncTask) => {
    if (!item.podName) {
      store.commit('SET_SNACKBAR', {
        text: i18nTask.t('tip.no_pod'),
        color: 'warning',
      });
      return;
    }

    const pod = await new Pod({ metadata: { name: item.podName, namespace: SERVICE_PAI } }).getPod(
      store.getters.Region().ClusterName,
      { noprocessing: true },
    );

    const container = pod.spec.containers?.length > 0 ? pod.spec.containers[0].name : '';
    const _item = {
      namespace: pod.metadata.namespace,
      name: pod.metadata.name,
      containers: pod?.status?.containerStatuses?.concat(
        pod.spec.initContainers
          ? pod.spec.initContainers.map((i) => {
              return { ...i, showName: `${i.name} (init)` } as any;
            })
          : [],
      ),
    };
    containerLog.value.init(container, _item, false, true);
    containerLog.value.open();
  };
</script>
