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
  <ClusterGpuInstanceLayout>
    <v-container class="pa-0" fluid>
      <v-card flat>
        <v-card-title class="px-0">
          <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.spec'), value: 'search' }" :filters="filters" />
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
                  <v-btn color="primary" text @click="addInstance">
                    <v-icon left>mdi-plus-box</v-icon>
                    {{ i18n.t('operate.create_c', [i18nLocal.t('resource.spec')]) }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-card-title>
        <v-card-text class="px-0">
          <v-data-table
            class="kubegems__table-row-pointer"
            disable-filtering
            disable-sort
            :headers="headers"
            hide-default-footer
            :items="pagination.items"
            :items-per-page="pagination.size"
            :no-data-text="i18n.t('data.no_data')"
            :page.sync="pagination.page"
          >
            <template #item.cpu="{ item }">
              {{ getSkuInfo(item, 'cpu').resourceQuantity }}
            </template>
            <template #item.cpuMode="{ item }">
              {{ getSkuInfo(item, 'cpu').name }}
            </template>
            <template #item.gpu="{ item }">
              {{ getSkuInfo(item, 'gpu').resourceQuantity }}
            </template>
            <template #item.gpuMode="{ item }">
              {{ getSkuInfo(item, 'gpu').name }}
            </template>
            <template #item.flops="{ item }">
              {{ item.config.flops }}
            </template>
            <template #item.enabled="{ item }">
              <span v-if="item.enabled">
                <v-icon color="primary" small> mdi-check-circle </v-icon>
                {{ i18nLocal.t('operate.online') }}
              </span>
              <span v-else>
                <v-icon color="error" small> mdi-minus-circle </v-icon>
                {{ i18nLocal.t('operate.offline') }}
              </span>
            </template>
            <template #item.price="{ item }"> ¥ {{ item.config.price }} </template>
            <template #item.action="{ item }">
              <v-flex :id="`r${item.name}`" />
              <v-menu :attach="`#r${item.name}`" left>
                <template #activator="{ on }">
                  <v-btn icon>
                    <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-card-text class="pa-2">
                    <v-flex v-if="!item.enabled">
                      <v-btn color="primary" small text @click="onlineInstance(item)">
                        {{ i18nLocal.t('operate.online') }}
                      </v-btn>
                    </v-flex>
                    <v-flex v-else>
                      <v-btn color="error" small text @click="offlineInstance(item)">
                        {{ i18nLocal.t('operate.offline') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="primary" small text @click="updateInstance(item)">
                        {{ i18n.t('operate.edit') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="error" small text @click="removeInstance(item)">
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
            @loaddata="getInstanceList"
          />
        </v-card-text>
      </v-card>

      <AssetForm ref="asset" @refresh="getInstanceList" />
    </v-container>
  </ClusterGpuInstanceLayout>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref, watch } from 'vue';

  import { Instance, SkuResource } from '../../api/instance';
  import AssetForm from './components/AssetForm.vue';
  import ClusterGpuInstanceLayout from './components/ClusterGpuInstanceLayout.vue';
  import { useI18n } from './i18n';

  const query = useQuery();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const headers = [
    { text: i18nLocal.t('table.instance'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.cpu'), value: 'cpu', align: 'start' },
    { text: i18nLocal.t('table.cpu_mode'), value: 'cpuMode', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.gpu_mode'), value: 'gpuMode', align: 'start' },
    { text: i18nLocal.t('table.flops'), value: 'flops', align: 'start' },
    { text: i18nLocal.t('table.price'), value: 'price', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'enabled', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let pagination: Pagination<Instance> = reactive<Pagination<Instance>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getInstanceList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Instance({
      region: query.value.region,
    }).getInstanceList({
      page: params.page,
      size: params.size,
      search: params.search,
      'device-name': query.value.catalog,
    });
    pagination = Object.assign(pagination, convertResponse2Pagination(data));
  };

  const filters = [{ text: i18nLocal.t('filter.spec'), value: 'search', items: [] }];

  watch(
    () => query,
    async (newValue) => {
      if (!newValue.value.region && !newValue.value.catalog) return;
      if (newValue.value.search) {
        pagination.search = newValue.value.search;
      } else {
        pagination.search = '';
      }
      getInstanceList();
    },
    {
      immediate: true,
      deep: true,
    },
  );

  const pageChange = (page: number): void => {
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.page = 1;
    pagination.size = size;
  };

  const getSkuInfo = (item: Instance, type: string): SkuResource => {
    const resource = item.resources.find((r) => {
      return r.resourceName.indexOf(type) > -1;
    });
    return new SkuResource(resource);
  };

  const asset = ref(null);
  const addInstance = (): void => {
    asset.value.open();
  };

  const updateInstance = (item: Instance): void => {
    asset.value.init(item);
    asset.value.open();
  };

  const removeInstance = (item: Instance): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.spec')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.spec')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Instance(param.item).deleteInstance();
          getInstanceList();
        }
      },
    });
  };

  const onlineInstance = (item: Instance): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.online_c', [i18nLocal.t('resource.spec')]),
      content: {
        text: `${i18nLocal.t('operate.online_c', [i18nLocal.t('resource.spec')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.enabled = true;
          await new Instance(param.item).updateInstance();
          getInstanceList();
        }
      },
    });
  };

  const offlineInstance = (item: Instance): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.offline_c', [i18nLocal.t('resource.spec')]),
      content: {
        text: `${i18nLocal.t('operate.offline_c', [i18nLocal.t('resource.spec')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.enabled = false;
          await new Instance(param.item).updateInstance();
          getInstanceList();
        }
      },
    });
  };
</script>
