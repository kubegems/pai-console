<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
-->
<template>
  <v-container fluid>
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
          @loaddata="getMountPointList"
        />
      </v-card-text>
    </v-card>

    <ImageForm ref="image" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { computed, reactive, ref } from 'vue';

  import ImageForm from './components/ImageForm.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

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

  const getMountPointList = () => {
    return;
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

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
