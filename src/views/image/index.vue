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
    <BaseBreadcrumb />

    <v-card>
      <v-card-title class="py-4">
        <BaseFilter1 :default="{ items: [], text: i18nLocal.t('filter.name'), value: 'search' }" :filters="filters" />
        <v-spacer />
        <v-menu v-if="tab === 0" left>
          <template #activator="{ on }">
            <v-btn icon>
              <v-icon color="primary" v-on="on"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="primary" text @click="addSelfImage">
                  <v-icon left>mdi-plus-box</v-icon>
                  {{ i18n.t('operate.create_c', [i18nLocal.t('resource.self')]) }}
                </v-btn>
              </v-flex>
            </v-card-text>
          </v-card>
        </v-menu>
      </v-card-title>
      <v-card-text>
        <v-tabs v-model="tab" class="rounded-t" height="30" @change="tabChanged">
          <v-tab v-for="item in tabItems" :key="item.value">
            {{ item.text }}
          </v-tab>
        </v-tabs>
        <v-data-table
          disable-sort
          :headers="headers"
          hide-default-footer
          :items="pagination.items"
          :items-per-page="pagination.size"
          :no-data-text="i18n.t('data.no_data')"
          :page.sync="pagination.page"
        />
        <BasePagination
          v-if="pagination.pageCount >= 1"
          v-model="pagination.page"
          :page-count="pagination.pageCount"
          :size="pagination.size"
          @changepage="pageChange"
          @changesize="sizeChange"
          @loaddata="getImageList"
        />
      </v-card-text>
    </v-card>

    <ImageForm ref="image" @refresh="getImageList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { computed, onMounted, reactive, ref } from 'vue';

  import { Image } from '../../api/image';
  import { usePreCheck } from '../../hooks/precheck';
  import ImageForm from './components/ImageForm.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const tab = ref<number>(0);
  const tabItems = [
    { text: i18nLocal.t('resource.self'), value: 'self' },
    { text: i18nLocal.t('resource.opensource'), value: 'opensource' },
  ];

  const headers = computed(() => {
    return [
      { text: i18nLocal.t('table.base'), value: 'base', align: 'start' },
      { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start' },
      { text: i18nLocal.t('table.version'), value: 'version', align: 'start' },
      { text: i18nLocal.t('table.scenes'), value: 'scenes', align: 'start' },
      { text: i18nLocal.t('table.address'), value: 'address', align: 'start' },
      { text: '', value: 'action', align: 'center', width: 20 },
    ];
  });

  let pagination: Pagination<Task> = reactive<Pagination<Task>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getImageList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Image({ tenant: store.getters.Tenant().TenantName }).getImageList({
      page: params.page,
      size: params.size,
      search: params.search,
    });
    pagination = Object.assign(pagination, data);
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

  onMounted(() => {
    if (!usePreCheck()) return;
    getImageList();
  });

  const pageChange = (page: number): void => {
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.page = 1;
    pagination.size = size;
  };

  const tabChanged = (): void => {
    pagination.page = 1;
    pagination.size = 10;
  };

  const image = ref(null);
  const addSelfImage = (): void => {
    image.value.open();
  };
</script>
