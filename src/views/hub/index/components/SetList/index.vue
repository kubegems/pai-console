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
  <v-card>
    <v-card-title>
      <BaseFilter1
        :default="{ items: [], text: `${i18nLocal.t('filter.search')}`, value: 'search' }"
        :filters="filters"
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
              <v-btn color="primary" text @click="batchOperateModel(true)">
                <v-icon left>mdi-arrow-up-bold</v-icon>
                {{ i18nLocal.t('operate.online') }}
              </v-btn>
            </v-flex>
            <v-flex>
              <v-btn color="error" text @click="batchOperateModel(false)">
                <v-icon left>mdi-arrow-down-bold</v-icon>
                {{ i18nLocal.t('operate.offline') }}
              </v-btn>
            </v-flex>
          </v-card-text>
        </v-card>
      </v-menu>
    </v-card-title>
    <v-card-text>
      <v-data-table
        disable-sort
        :headers="headers"
        hide-default-footer
        item-key="name"
        :items="items"
        :items-per-page="pagination.size"
        :no-data-text="i18n.t('data.no_data')"
        :page.sync="pagination.page"
        show-select
        @item-selected="selected"
        @toggle-select-all="toggleSelectAll"
      >
        <template #item.name="{ item }">
          <v-badge
            v-if="item.annotations && item.annotations['recommendation-comment']"
            bordered
            color="primary"
            icon="mdi-script-text"
            inline
          >
            <a class="text-subtitle-2 kubegems__inline_flex" @click.stop>
              {{ item.name }}
            </a>
          </v-badge>
          <a v-else class="text-subtitle-2 kubegems__inline_flex" @click.stop>
            {{ item.name }}
          </a>
        </template>
        <template #item.versions="{ item }">
          <BaseCollapseChips id="m_version" :chips="item.versions || []" icon="mdi-alpha-v-circle" single-line />
        </template>
        <template #item.lastModified="{ item }">
          {{ item && item.modified ? moment(item.modified).format('lll') : '' }}
        </template>
        <template #item.task="{ item }">
          {{ item && item.metadata && item.metadata['task'] ? item.metadata['task'].join(',') : '' }}
        </template>
        <template #item.framework="{ item }">
          {{ item && item.metadata && item.metadata['framework'] ? item.metadata['framework'].join(',') : '' }}
        </template>
        <template #item.recomment="{ item }">
          <div class="text-end">
            <v-icon v-if="item && item.annotations && item.annotations['recommendation-score'] >= 80" color="error">
              mdi-fire
            </v-icon>
            {{ item && item.annotations ? item.annotations['recommendation-score'] : '' }}
            <v-btn color="orange" icon @click="recommendModel(item)">
              <v-icon small>mdi-circle-edit-outline</v-icon>
            </v-btn>
          </div>
        </template>
        <template #item.enabled="{ item }">
          <template v-if="item.visibility === 'public'">
            <v-icon color="success" small>mdi-check-circle</v-icon>
            {{ i18nLocal.t('operate.online') }}
          </template>
          <template v-else>
            <v-icon color="error" small>mdi-close-circle</v-icon>
            {{ i18nLocal.t('operate.offline') }}
          </template>
        </template>
        <template #item.auth="{ item }">
          <template v-if="item.annotations && item.annotations['modelx.kubegems.io/token-required'] === 'true'">
            <v-icon color="success" small>mdi-check-circle</v-icon>
            {{ i18nLocal.t('tip.need_auth') }}
          </template>
          <template v-else>
            <v-icon color="error" small>mdi-close-circle</v-icon>
            {{ i18nLocal.t('tip.not_need_auth') }}
          </template>
        </template>
        <template #item.tags="{ item }">
          <BaseCollapseChips
            id="m_tag"
            :chips="item.metadata ? item.metadata.tags || [] : []"
            icon="mdi-label"
            single-line
          />
          <v-btn class="float-right" color="orange" icon @click="tagModel(item)">
            <v-icon small>mdi-circle-edit-outline</v-icon>
          </v-btn>
        </template>
        <template #item.action="{ item, index }">
          <v-flex :id="`rm${index}`" />
          <v-menu :attach="`#rm${index}`" left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" small text @click="togglePublishModel(item)">
                    {{ item.enabled ? i18nLocal.t('operate.offline') : i18nLocal.t('operate.online') }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="primary" small text @click="recommendContentModel(item)">
                    {{ i18nLocal.t('operate.recommend_content') }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" small text @click="removeModel(item)"> {{ i18n.t('operate.delete') }} </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </template>
      </v-data-table>

      <div>
        <v-btn class="float-right" color="primary" icon @click="next">
          <v-icon>mdi-chevron-right</v-icon>
        </v-btn>
        <v-btn class="float-right" color="primary" icon @click="prev">
          <v-icon>mdi-chevron-left</v-icon>
        </v-btn>
        <div class="kubegems__clear-float" />
      </div>

      <Recommend ref="recommend" @refresh="getRepositoryList(true, true)" />
      <RecommendContent ref="recommendContent" @refresh="getRepositoryList(true, true)" />
      <TagModel ref="tag" @refresh="getRepositoryList(true, true)" />
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import moment from 'moment';
  import { ComputedRef, computed, onMounted, reactive, ref, watch } from 'vue';

  import { AIHunPaginationRequest, HubIndex, HubProject, HubRepository } from '../../../../../api/hub';
  import { useI18n } from '../../i18n';
  import Recommend from './Recommend.vue';
  import RecommendContent from './RecommendContent.vue';
  import TagModel from './TagModel.vue';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const routeParams = useParams();

  const props = withDefaults(
    defineProps<{
      item?: HubProject;
      kind?: string;
    }>(),
    {
      item: void 0,
      kind: 'model',
    },
  );

  const headers: ComputedRef<any[]> = computed(() => {
    const items = [
      { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
      // { text: i18nLocal.t('table.version'), value: 'versions', align: 'start' },
      { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start' },
      { text: i18nLocal.t('table.task'), value: 'task', align: 'start' },
      { text: i18nLocal.t('table.tag'), value: 'tags', align: 'start' },
      { text: i18nLocal.t('table.last_modified'), value: 'lastModified', align: 'start' },
      { text: i18nLocal.t('table.recommend'), value: 'recomment', align: 'start', width: 120 },
      { text: i18nLocal.t('table.published'), value: 'enabled', align: 'start', width: 90 },
      { text: '', value: 'action', align: 'center', width: 20, sortable: false },
    ];
    if (props.item?.registry && !props.item.registry.online) {
      items.splice(8, 0, { text: i18nLocal.t('table.auth'), value: 'auth', align: 'start', width: 90 });
    }
    return items;
  });

  let pagination: AIHunPaginationRequest = reactive<AIHunPaginationRequest>({
    limit: 10,
    continue: '',
  });

  const lastContinue = ref('');
  const prev = (): void => {
    if (lastContinue.value) getRepositoryList(true);
  };

  const next = (): void => {
    if (pagination.continue) getRepositoryList();
  };

  const items = ref<HubRepository[]>([]);
  const getRepositoryList = async (prev = false, refresh = false): Promise<void> => {
    const selector = stringifySelector({
      matchExpressions: [
        {
          key: 'kind',
          operator: 'in',
          values: [props.kind],
        },
      ].concat(
        ['task', 'tags', 'license']
          .map((key) => {
            if (query.value[key])
              return {
                key: key,
                operator: 'in',
                values: [query.value[key]],
              };
          })
          .filter((f) => Boolean(f)),
      ),
    });
    if (!refresh) lastContinue.value = pagination.continue;
    const data = await new HubRepository().getRepositoryList(routeParams.value.name, {
      limit: pagination.limit,
      continue: prev ? lastContinue.value : pagination.continue,
      selector: selector,
      search: query.value.search || '',
    });
    items.value = data.items;
    pagination.continue = data.continue;
  };

  watch(
    () => props.item,
    async (newValue) => {
      if (!newValue) return;
      lastContinue.value = '';
      pagination.continue = '';
      getRepositoryList();
    },
    {
      immediate: true,
      deep: true,
    },
  );

  watch(
    () => props.kind,
    async (newValue) => {
      if (!newValue) return;
      lastContinue.value = '';
      pagination.continue = '';
      getRepositoryList();
    },
    {
      deep: true,
    },
  );

  const filters: ComputedRef<any[]> = computed(() => {
    return [{ text: i18nLocal.t('filter.search'), value: 'search', items: [] }].concat(conditions.value);
  });
  const query = useQuery();
  watch(
    () => query.value,
    async (newValue, oldValue) => {
      if (newValue !== oldValue && newValue !== null) {
        lastContinue.value = '';
        pagination.continue = '';
        getRepositoryList();
      }
    },
    {
      deep: true,
    },
  );

  const conditions = ref<any>([]);
  const generateFilter = async (): Promise<void> => {
    const data = await new HubIndex().getHubIndexSelector({ noprocessing: true });
    conditions.value.push({
      text: 'Tag',
      value: 'tags',
      items: data?.tags?.map((d) => {
        return { text: d, value: d, parent: 'tags' };
      }),
    });
    conditions.value.push({
      text: 'License',
      value: 'license',
      items: data?.license?.map((d) => {
        return { text: d, value: d, parent: 'license' };
      }),
    });
    conditions.value.push({
      text: i18nLocal.t('filter.task'),
      value: 'task',
      items: data?.task?.map((d) => {
        return { text: d, value: d, parent: 'task' };
      }),
    });
  };

  onMounted(() => {
    generateFilter();
  });

  const selectedRepositoryList = ref<HubRepository[]>([]);
  const toggleSelectAll = (params: { items: HubRepository[]; value: boolean }): void => {
    if (params.value) {
      selectedRepositoryList.value = deepCopy(params.items);
    } else {
      selectedRepositoryList.value = [];
    }
  };
  const selected = (params: { item: HubRepository; value: boolean }): void => {
    const index = selectedRepositoryList.value.findIndex((u) => {
      return u.name === params.item.name;
    });
    if (params.value) {
      if (index === -1) selectedRepositoryList.value.push(params.item);
    } else {
      if (index > -1) selectedRepositoryList.value.splice(index, 1);
    }
  };

  const recommend = ref<any>(null);
  const recommendModel = (item: HubRepository): void => {
    recommend.value.init(item, props.kind);
    recommend.value.open();
  };

  const recommendContent = ref<any>(null);
  const recommendContentModel = (item: HubRepository): void => {
    recommendContent.value.init(item, props.kind);
    recommendContent.value.open();
  };

  const tag = ref<any>(null);
  const tagModel = (item: HubRepository): void => {
    tag.value.init(item, props.kind);
    tag.value.open();
  };

  const removeModel = (item: HubRepository): void => {
    store.commit('SET_CONFIRM', {
      title: `${i18n.t('operate.delete')} ${i18nLocal.t('tab.ai_model')}`,
      content: {
        text: `${i18n.t('operate.delete')} ${i18nLocal.t('tab.ai_model')} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        await new HubRepository({ name: param.item.name }).deleteRepository(routeParams.value.name);
        getRepositoryList();
      },
    });
  };

  const togglePublishModel = (item: HubRepository): void => {
    store.commit('SET_CONFIRM', {
      title:
        item.visibility === 'public'
          ? `${i18nLocal.t('operate.offline')} ${i18nLocal.t('tab.ai_model')}`
          : `${i18nLocal.t('operate.online')} ${i18nLocal.t('tab.ai_model')}`,
      content: {
        text:
          item.visibility === 'public'
            ? `${i18nLocal.t('operate.offline')} ${i18nLocal.t('tab.ai_model')} ${item.name}`
            : `${i18nLocal.t('operate.online')} ${i18nLocal.t('tab.ai_model')} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        const data = deepCopy(param.item);
        if (data.visibility === 'public') data.visibility = 'private';
        else data.visibility = 'public';
        await new HubRepository(data).updateRepository(routeParams.value.name);
        getRepositoryList(true, true);
      },
    });
  };

  const batchOperateModel = (online = true): void => {
    if (selectedRepositoryList.value.length === 0) {
      store.commit('SET_SNACKBAR', {
        text: i18n.t('tip.batch_select_c', [i18nLocal.t(`resource.${props.kind}`)]),
        color: 'warning',
      });
      return;
    }
    const resources: string[] = selectedRepositoryList.value.map((c: HubRepository) => c.name);
    store.commit('SET_CONFIRM', {
      title: online
        ? `${i18n.t('operate.batch')} ${i18nLocal.t('operate.online')} ${i18nLocal.t('tab.ai_model')}`
        : `${i18n.t('operate.batch')} ${i18nLocal.t('operate.offline')} ${i18nLocal.t('tab.ai_model')}`,
      content: {
        text: `${resources.join(',')}`,
        type: 'batch_delete',
        one: resources.length === 1 ? resources[0] : undefined,
        status: {},
        tip: online ? `${i18nLocal.t('operate.online')}` : `${i18nLocal.t('operate.offline')}`,
      },
      param: {},
      doFunc: async (): Promise<void> => {
        for (const index in selectedRepositoryList.value) {
          const model = selectedRepositoryList.value[index];
          try {
            if (online) model.visibility = 'public';
            else model.visibility = 'private';
            await new HubRepository(model).updateRepository(routeParams.value.name);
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
        getRepositoryList(true, true);
      },
    });
  };
</script>
