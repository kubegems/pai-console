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
  <v-menu
    v-model="state.menu"
    bottom
    :close-on-click="false"
    :close-on-content-click="false"
    left
    min-width="1160px"
    nudge-right="12"
    nudge-top="400"
    offset-y
    origin="top center"
    transition="scale-transition"
  >
    <template #activator="on">
      <v-row class="mt-0">
        <v-col v-if="value" class="pt-0" cols="4">
          <v-hover #default="{ hover }">
            <v-card class="kubegems__pointer huggingface huggingface__pos" :elevation="hover ? 2 : 0" flat v-on="on">
              <v-list-item three-line>
                <v-list-item-content>
                  <v-list-item-title class="text-body-2 kubegems__pointer">
                    <v-icon color="primary" left>{{ kind === 'modelset' ? 'mdi-cube' : 'mdi-database' }}</v-icon>
                    {{ value }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <span class="text-body-2"> 来自全球最大最活跃的AI社区 </span>
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              <v-flex class="huggingface__watermark-bg" />
              <v-flex class="huggingface__watermark font-weight-medium">
                {{ i18nLocal.t(`tip.${kind}`) }}
              </v-flex>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
      <v-flex class="grey lighten-4 rounded mt-3">
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-subtitle class="text-body-2 py-0 text-center">
              <v-btn color="primary" text @click="open">
                <v-icon left small> mdi-swap-horizontal </v-icon>
                {{ i18nLocal.t('tip.huggingface_conf') }}
              </v-btn>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-flex>
    </template>
    <v-card>
      <v-card-text class="pa-2 py-3">
        <BaseSubTitle :title="i18nLocal.t('tip.huggingface_conf')" />
        <v-data-table
          v-model="selected"
          class="mx-2 mt-2 pa-2 rounded table huggingface__table"
          dense
          disable-sort
          :footer-props="{
            'items-per-page-options': [10],
            'items-per-page-text': i18nLocal.t('tip.per_page'),
          }"
          :headers="headers"
          item-key="name"
          item-selected="name"
          :items="pagination.items"
          :items-per-page="10"
          show-select
          single-select
        >
          <template #top>
            <div class="mb-1 mx-1">
              <v-text-field
                v-model="pagination.search"
                class="pt-0 my-2"
                hide-details
                prepend-inner-icon="mdi-magnify"
                @keyup.enter="getHuggingItems({ page: 1, size: 1000, search: pagination.search })"
              />
            </div>
          </template>
          <template #item.lastModified="{ item }">
            {{ moment(item.lastModified).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
          <template #item.likes="{ item }">
            {{ item.likes.toLocaleString() }}
          </template>
          <template #item.downloads="{ item }">
            {{ item.downloads.toLocaleString() }}
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="pa-0">
        <v-spacer />
        <v-btn class="mr-2 mb-2" color="error" dark right small text @click="close">
          {{ i18n.t('operate.close') }}
        </v-btn>
        <v-btn class="mr-2 mb-2" color="primary" dark right small text @click="addHuggingFace">
          {{ i18n.t('operate.confirm') }}
        </v-btn>
      </v-card-title>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import moment from 'moment';
  import { onMounted, reactive, ref } from 'vue';

  import { HubRepository, AIHubPaginationResponse } from '../../api/hub';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const props = withDefaults(
    defineProps<{
      value: string;
      kind?: string;
    }>(),
    {
      value: void 0,
      kind: void 0,
    },
  );

  const state = reactive({
    menu: false,
    valid: false,
  });

  const emit = defineEmits(['input', 'change', 'overlay']);
  const open = (): void => {
    state.menu = true;
    if (props.value) {
      const index = pagination.items.findIndex((item) => item.name === props.value);
      if (index === -1) {
        const _item = new HubRepository({ name: props.value });
        selected.value = [_item];
        pagination.items.splice(0, 0, _item);
      } else {
        selected.value = [pagination.items[index]];
      }
    }
    emit('overlay', true);
  };

  const addHuggingFace = (): void => {
    if (selected.value.length === 0) {
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.select_one_image'),
        color: 'warning',
      });
      return;
    }
    emit('input', selected.value[0]?.name);
    emit('change', selected.value[0]?.name);
    close();
  };

  const close = (): void => {
    state.menu = false;
    selected.value = [];
    emit('overlay', false);
  };

  const selected = ref([]);
  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name' },
    { text: i18nLocal.t('table.author'), value: 'author' },
    { text: i18nLocal.t('table.task'), value: 'task' },
    { text: i18nLocal.t('table.downloads'), value: 'downloads' },
    { text: i18nLocal.t('table.likes'), value: 'likes' },
    { text: i18nLocal.t('table.last_update_at'), value: 'lastModified' },
  ];

  let pagination: Pagination<HubRepository> = reactive<Pagination<HubRepository>>({
    page: 1,
    size: 1000,
    pageCount: 0,
    items: [],
    search: '',
  });
  const getHuggingItems = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const p = { page: params.page, size: params.size, search: params.search || '' };
    const selector = stringifySelector({
      matchExpressions: [
        {
          key: 'kind',
          operator: 'in',
          values: [props.kind],
        },
      ],
    });
    const data: AIHubPaginationResponse<HubRepository> = await new HubRepository().getRepositoryList('huggingface', {
      ...p,
      selector: selector,
    });
    pagination.items = data.items;
  };

  onMounted(() => {
    getHuggingItems();
  });
</script>

<style lang="scss" scoped>
  .huggingface {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 100px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 8px;
      right: -1px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 48px;
  }

  .filter {
    &__label {
      line-height: 39px;
    }
  }
  .table {
    border: 2px solid var(--primary-color);
  }
</style>
