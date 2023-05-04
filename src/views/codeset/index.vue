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
    <BaseBreadcrumb />

    <v-row class="mt-3">
      <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
        <v-hover #default="{ hover }">
          <v-card class="mx-auto" :elevation="hover ? 5 : 0" flat height="100%">
            <v-list-item three-line>
              <v-list-item-avatar class="primary--text" size="80" tile>
                <BaseLogo icon-name="git" :width="70" />
              </v-list-item-avatar>
              <v-list-item-content>
                <v-list-item-title class="text-h6 mb-1">
                  {{ item.name }}
                </v-list-item-title>
                <v-list-item-subtitle>
                  <span class="text-body-2"> {{ $t('table.kubernetes_version') }} : </span>
                  {{ item.Version === '' ? '-' : item.Version }}
                </v-list-item-subtitle>
                <v-list-item-subtitle>
                  <span class="text-body-2"> APIServer : </span>
                  {{ item.APIServer === '' ? '-' : item.APIServer }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-card-actions>
              <v-spacer />
            </v-card-actions>
          </v-card>
        </v-hover>
      </v-col>
      <v-col class="pt-0" cols="3">
        <v-card class="kubegems__full-height" flat min-height="168">
          <v-card-text class="pa-0 kubegems__full-height">
            <v-list-item class="kubegems__full-height" three-line>
              <v-list-item-content>
                <v-btn block class="text-h6" color="primary" text @click="createCodeset">
                  <v-icon left>mdi-plus-box</v-icon>
                  {{ i18nLocal.t('operate.add_c', [i18nLocal.t('resource.codeset')]) }}
                </v-btn>
              </v-list-item-content>
            </v-list-item>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <CodeForm ref="code" @refresh="getCodesetList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { onMounted, reactive, ref } from 'vue';

  import { Codeset } from '../../api/codeset';
  import { usePreCheck } from '../../hooks/precheck';
  import CodeForm from './components/CodeForm.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const store = useStore();

  let pagination: Pagination<Codeset> = reactive<Pagination<Codeset>>({
    page: 1,
    size: 10,
    pageCount: 0,
    items: [
      {
        extra: {
          password: 'string',
          repo: 'string',
          revision: 'string',
          username: 'string',
        },
        capacity: 'string',
        region: 'string',
        status: 'string',
        tenant: 'string',
        createdAt: '2023-04-28T07:22:48.738Z',
        creator: 'string',
        description:
          'Pretrained model on English language using a masked language modeling (MLM) objective. It was introduced in this paper and first released in this repository. This model is uncased: it does not make a difference between english and English.',
        name: 'string',
        updatedAt: '2023-04-28T07:22:48.738Z',
      },
    ],
    search: '',
  });

  const getCodesetList = async (params: KubePaginationRequest = pagination): Promise<void> => {
    const data = await new Codeset({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getCodesetList({
      page: params.page,
      size: params.size,
    });
    pagination = Object.assign(pagination, data);
  };

  onMounted(() => {
    if (!usePreCheck()) return;
    getCodesetList();
  });

  const code = ref<any>(null);
  const createCodeset = (): void => {
    code.value.open();
  };
</script>
