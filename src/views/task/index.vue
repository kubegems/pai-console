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
        <v-menu left>
          <template #activator="{ on }">
            <v-btn icon>
              <v-icon color="primary" v-on="on"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="primary" text @click="addTask">
                  <v-icon left>mdi-plus-box</v-icon>
                  {{ i18n.t('operate.create_c', [i18nLocal.t('resource.task')]) }}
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
        :items="pagination.items"
        :items-per-page="pagination.size"
        :no-data-text="i18n.t('data.no_data')"
        :page.sync="pagination.page"
      >
        <template #item.name="item">
          <a class="text-subtitle-2" @click.stop="toTaskDetail(item)">
            {{ item.name }}
          </a>
        </template>
      </v-data-table>

      <BasePagination
        v-if="pagination.pageCount >= 1"
        v-model="pagination.page"
        :page-count="pagination.pageCount"
        :size="pagination.size"
        @changepage="pageChange"
        @changesize="sizeChange"
        @loaddata="getTaskList"
      />
    </v-card>

    <TaskFrom ref="task" @refresh="getTaskList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useTaskPagination } from '@kubegems/api/hooks/pai';
  import { Task } from '@kubegems/api/typed/pai';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery, useRouter } from '@kubegems/extension/router';
  import { reactive, ref, watch } from 'vue';

  import TaskFrom from './components/TaskForm/index.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const router = useRouter();

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.type'), value: 'type', align: 'start' },
    { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start' },
    { text: i18nLocal.t('table.power'), value: 'power', align: 'start' },
    { text: i18nLocal.t('table.gpu'), value: 'gpu', align: 'start' },
    { text: i18nLocal.t('table.deadline'), value: 'deadline', align: 'start' },
    { text: i18nLocal.t('table.creator'), value: 'creator', align: 'start' },
    { text: i18nLocal.t('table.status'), value: 'status', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let pagination: Pagination<Task> = reactive<Pagination<Task>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [],
    search: '',
  });

  const getTaskList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data: Pagination<Task> = await useTaskPagination(new Task(), params.page, params.size, params.search);
    pagination = Object.assign(pagination, data);
  };

  const filters = [{ text: i18nLocal.t('filter.name'), value: 'search', items: [] }];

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
      getTaskList();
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

  const toTaskDetail = (item: Task): void => {
    router.push({
      name: 'pai-train-detail',
      params: {
        name: item.name,
      },
    });
  };

  const task = ref(null);
  const addTask = (): void => {
    task.value.open();
  };
</script>
