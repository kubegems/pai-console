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
  <div>
    <v-card outlined>
      <v-card-title class="py-4">
        <v-spacer />
        <v-menu left>
          <template #activator="{ on }">
            <v-btn icon v-on="on">
              <v-icon color="primary"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="primary" text @click="addImage">
                  {{ i18n.t('operate.create_c', [i18nLocal.t('resource.image')]) }}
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
          :items="pagination.items"
          :items-per-page="pagination.size"
          :no-data-text="i18n.t('data.no_data')"
          :page.sync="pagination.page"
        >
          <template #item.name="{ item }">
            <div class="text--primary text-subtitle-1">{{ item.name }}</div>
            <div class="text-body-2 text--secondary">{{ item.description || '-' }}</div>
          </template>
          <template #item.for="{ item }">
            {{ i18nLocal.t(`tip.${item.labels ? item.labels.for : 'generic'}`) }}
          </template>
          <template #item.framework="{ item }">
            <div class="float-left">
              <BaseLogo
                class="mr-2"
                color="textPrimary"
                default-logo="none"
                :icon-name="item.labels ? item.labels.framework : '-'"
                :ml="0"
                :mt="1"
                :width="20"
              />
            </div>
            <div class="float-left table__icon">
              {{ item.labels ? item.labels.framework : '-' }}
            </div>
            <div class="kubegems__clear-float" />
          </template>
          <template #item.version="{ item }">
            {{ item.labels ? item.labels.python : '-' }}
          </template>
          <template #item.os="{ item }">
            <div class="float-left">
              <BaseIcon
                class="mt-1 mr-1"
                height="20px"
                :icon="item.labels ? getOSIcon(item.labels.os) : '-'"
                width="20px"
              />
            </div>
            <div class="float-left table__icon">
              {{ item.labels ? item.labels.os : '-' }}
            </div>
            <div class="kubegems__clear-float" />
          </template>
          <template #item.processor="{ item }">
            {{ item.labels ? item.labels.processor : '-' }}
          </template>
          <template #item.cuda="{ item }">
            {{ item.labels ? item.labels.cuda : '-' }}
          </template>
          <template #item.action="{ item, index }">
            <v-flex :id="`r-openimage${index}`" />
            <v-menu :attach="`#r-openimage${index}`" left>
              <template #activator="{ on }">
                <v-btn icon>
                  <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="pa-2">
                  <v-flex>
                    <v-btn color="primary" small text @click="updateImage(item)">
                      {{ i18n.t('operate.update') }}
                    </v-btn>
                  </v-flex>
                  <v-flex>
                    <v-btn color="error" small text @click="removeImage(item)">
                      {{ i18n.t('operate.delete') }}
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
          :front-page="true"
          :page-count="pagination.pageCount"
          :size="pagination.size"
          @changepage="pageChange"
          @changesize="sizeChange"
          @loaddata="getImageList"
        />
      </v-card-text>
    </v-card>

    <ImageForm ref="image" @refresh="getImageList" />
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { sleep } from '@kubegems/libs/utils/helpers';
  import { stringifySelector } from '@kubegems/libs/utils/k8s_selector';
  import { ComputedRef, computed, onMounted, reactive, ref, watch } from 'vue';

  import { Image } from '../../../api/image';
  import ImageForm from '../../image/components/ImageForm.vue';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const query = useQuery();

  const headers: ComputedRef<any[]> = computed(() => {
    const items: any = [
      { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
      { text: i18nLocal.t('table.framework'), value: 'framework', align: 'start', width: 170 },
      { text: i18nLocal.t('table.cuda'), value: 'cuda', align: 'start' },
      { text: i18nLocal.t('table.for'), value: 'for', align: 'start', width: 80 },
      { text: i18nLocal.t('table.version'), value: 'version', align: 'start' },
      { text: i18nLocal.t('table.os'), value: 'os', align: 'start', width: 150 },
      { text: i18nLocal.t('table.processor'), value: 'processor', align: 'start' },
      { text: i18nLocal.t('table.address'), value: 'image', align: 'start' },
      { text: '', value: 'action', align: 'center', width: 80 },
    ];
    return items;
  });

  let pagination: Pagination<Image> = reactive<Pagination<Image>>({
    page: 1,
    size: 15,
    pageCount: 0,
    items: [],
    search: '',
  });

  const itemsCopy = ref<Image[]>([]);
  const getImageList = async (): Promise<void> => {
    const labelSelector: any = stringifySelector({
      matchExpressions: [
        {
          key: 'for',
          operator: 'in',
          values: ['modeling', 'training', 'generic', 'inference', 'clean'],
        },
      ],
    });
    const data = await new Image().getPublicImageList({
      'label-selector': labelSelector,
    });
    pagination.items = data;
    itemsCopy.value = data;
    pagination.pageCount = Math.ceil(data.length / pagination.size);
  };

  const customFilter = () => {
    if (query.value.search || query.value.for) {
      pagination.page = 1;
      pagination.items = itemsCopy.value.filter((item) => {
        let [searchResult, forResult] = [true, true];
        if (query.value.search) {
          searchResult =
            item.name && item.name?.toLocaleLowerCase()?.indexOf(query.value.search?.toLocaleLowerCase()) > -1;
        }
        if (query.value.for) {
          forResult = item.labels && item.labels.for === query.value.for;
        }
        return searchResult && forResult;
      });
    } else {
      pagination.items = itemsCopy.value;
    }
    pagination.pageCount = Math.ceil(pagination.items.length / pagination.size);
  };

  watch(
    () => query,
    (newValue) => {
      if (!newValue) return;
      pagination.page = 1;
      customFilter();
    },
    {
      immediate: true,
      deep: true,
    },
  );

  onMounted(() => {
    getImageList();
  });

  const pageChange = (page: number): void => {
    pagination.page = page;
  };

  const sizeChange = (size: number): void => {
    pagination.page = 1;
    pagination.size = size;
  };

  const image = ref(null);
  const addImage = (): void => {
    image.value.open(true);
  };

  const updateImage = (item: Image): void => {
    image.value.open(true);
    image.value.init(item);
  };

  const removeImage = (item: Image): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.image')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.image')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Image(param.item).deleteImage();
          await sleep(500);
          getImageList();
        }
      },
    });
  };

  const getOSIcon = (item): string => {
    const os = item;
    if (os?.indexOf('ubuntu') > -1) return 'logos:ubuntu';
    if (os?.indexOf('debian') > -1) return 'logos:debian';
    if (os?.indexOf('windows') > -1) return 'logos:microsoft-windows-icon';
    if (os?.indexOf('centos') > -1) return 'logos:centos-icon';
    if (os?.indexOf('redhat') > -1) return 'logos:redhat-icon';
  };
</script>

<style lang="scss" scoped>
  .table {
    &__icon {
      line-height: 28px;
    }
  }
</style>
