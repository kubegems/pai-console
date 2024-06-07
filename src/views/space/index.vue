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
          <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />

          <v-spacer />

          <v-btn icon @click.stop="refresh">
            <v-icon color="success" size="24">mdi-refresh</v-icon>
          </v-btn>
        </v-card-title>
      </v-card>

      <component
        :is="component"
        :items="pagination.items"
        @create="createSpace"
        @detail="toDetail"
        @edit="editSpace"
        @load="load"
        @remove="removeSpace"
      />
    </template>

    <BaseQueuePremission v-else />

    <SpaceForm ref="space" @refresh="reload" />
  </v-container>
</template>

<script lang="ts" setup>
  import { convertResponse2List, convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useMeta, useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_CONDA_CATALOG_KEY, PAI_WORKSPACE_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import {
    beautifyFloatNum,
    beautifyStorageUnit,
    randomString,
    sizeOfStorage,
    sleep,
  } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import { onUnmounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { SetBase } from '../../api/base';
  import { Conda } from '../../api/conda';
  import { AsyncTask } from '../../api/task';
  import { Workspace } from '../../api/workspace';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import CondaTemplate from './components/CondaTemplate.vue';
  import Personal from './components/Personal.vue';
  import SpaceForm from './components/SpaceForm/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const routeParams = useParams();
  const query = useQuery();
  const meta = useMeta();

  const component = ref(meta.value.type === 'developenv' ? CondaTemplate : Personal);

  watch(
    () => meta.value.type,
    (newVal) => {
      component.value = newVal === 'developenv' ? CondaTemplate : Personal;
    },
    { deep: true, immediate: true },
  );

  let pagination: Pagination<Workspace | Conda> = reactive<Pagination<Workspace | Conda>>({
    page: 1,
    size: 30,
    pageCount: 0,
    items: [],
    search: '',
  });

  const filterCreator = ref(false);

  const getSpaceList = async (params: KubePaginationRequest = pagination, append = false): Promise<void> => {
    if (!append) {
      pagination.total = 0;
      pagination.items = [];
    }
    const labelSelector: any = stringifySelector({
      matchExpressions: [
        {
          key: meta.value.type === 'developenv' ? PAI_CONDA_CATALOG_KEY : PAI_WORKSPACE_CATALOG_KEY,
          operator: 'in',
          values: [meta.value.type],
        },
      ],
    });
    const data =
      meta.value.type === 'developenv'
        ? await new Conda({
            region: store.getters.Region().RegionName,
            tenant: store.getters.Tenant().TenantName,
          }).getCondaList({
            page: params.page,
            size: params.size,
            noprocessing: append,
            creator: filterCreator.value ? store.state.User.Username : '',
            search: params.search || '',
            'label-selector': labelSelector,
          })
        : await new Workspace({
            region: store.getters.Region().RegionName,
            tenant: store.getters.Tenant().TenantName,
          }).getWorkspaceList({
            page: params.page,
            size: params.size,
            noprocessing: append,
            creator: filterCreator.value ? store.state.User.Username : '',
            search: params.search || '',
            // 'label-selector': labelSelector,
          });

    if (append) {
      pagination.items = pagination.items.concat(convertResponse2Pagination(data).items);
    } else {
      pagination = Object.assign(pagination, convertResponse2Pagination(data));
    }

    pagination.items.forEach((p) => {
      p.status.sizeShow = beautifyStorageUnit(parseFloat(p.status?.size || '0'));
      p.status.countShow = beautifyFloatNum(parseInt(p.status?.objectsCount || '0'), 0);
      p.status.progress = (sizeOfStorage(p.status.size) / sizeOfStorage(p?.config?.capacity || '0')) * 100;
      p.status.color = p.status.progress > 90 ? 'error' : p.status.progress > 80 ? 'warning' : 'primary';
      p.key = randomString(6);
    });
    pagination.items = pagination.items.slice();
  };

  const getAsyncTaskList = async () => {
    const names = pagination.items.map((item) => {
      return item.name;
    });
    const data = await new AsyncTask({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getTaskList({
      page: 1,
      size: 1000,
      noprocessing: true,
      'storageset-names': names.join(','),
      'storageset-kinds': meta.value.type === 'developenv' ? 'conda' : 'workspace',
    });
    convertResponse2List(data).forEach((task: any) => {
      const index = pagination.items.findIndex((item) => {
        return item.name === task.storageSetName;
      });
      if (index > -1) {
        const [downloader] = pagination.items[index].downloaders;
        if (downloader) {
          downloader.phase = task.phase;
          downloader.message = task.message;
          downloader.startTimestamp = task.startTimestamp;
          downloader.fullName = task.fullName;
        }
        const _index = pagination.items[index].downloaders.findIndex((d) => d.fullName === task.fullName);
        if (_index > -1) pagination.items[index].downloaders[_index] = downloader;
        else pagination.items[index].downloaders.push(downloader);
      }
    });
    pagination.items = pagination.items.slice();
  };

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];
  watch(
    () => query.value.search,
    async (newValue) => {
      if (newValue) {
        pagination.search = newValue;
      } else {
        pagination.search = '';
      }
      pagination.page = 1;
      if (!usePreCheck() || !useQueueCheck()) return;
      await getSpaceList();

      if (_cancel) _cancel();
      const { cancel } = useRequest(getAsyncTaskList, {
        pollingInterval: 1000 * 30,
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

  const space = ref<any>(void 0);
  const createSpace = (): void => {
    space.value.open(meta.value.type);
  };

  const editSpace = (item: Workspace): void => {
    space.value.init(item);
    space.value.open(meta.value.type);
  };

  const removeSpace = (item: Workspace): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.workspace')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.workspace')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          meta.value.type === 'developenv'
            ? await new Conda(param.item).deleteConda()
            : await new Workspace(param.item).deleteWorkspace();
          getSpaceList();
        }
      },
    });
  };

  const toDetail = (item: SetBase) => {
    router.push({ name: 'pai-workspace-detail', params: { ...routeParams.value, name: item.name } });
  };

  const load = (page = 1, size = 10, append = false) => {
    pagination.page = page;
    if (meta.value.type === 'developenv') pagination.size = size;
    getSpaceList(pagination, append);
  };

  const refresh = () => {
    load(pagination.page, pagination.size);
  };

  const reload = async () => {
    getSpaceList({ page: 1, size: 30 });
    await sleep(500);
    getAsyncTaskList();
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__linear {
      position: absolute;
      left: 0;
      bottom: 0;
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
    }

    &__content {
      max-height: 82px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }
</style>
