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
  <v-card class="pa-4" outlined>
    <v-card-title class="py-2 px-0">
      <template v-if="hasPerm">
        <Uploader :directory="query.dir || ''" :set="set" @refresh="getObjects(query.dir || '', true)" />

        <Uploader :directory="query.dir || ''" only-dir :set="set" @refresh="getObjects(query.dir || '', true)" />
      </template>

      <v-btn color="warning" depressed small @click.stop="batchDownloadObjects">
        <v-icon color="white" small> mdi-download </v-icon>
        {{ i18nLocal.t('tip.download') }}
      </v-btn>

      <v-spacer />
      <v-btn v-if="hasPerm" color="error" depressed small @click.stop="batchDeleteObjects">
        <v-icon color="white" small> mdi-delete </v-icon>
        {{ i18n.t('operate.delete') }}
      </v-btn>
    </v-card-title>

    <div class="text-body-1 py-2 d-flex mx-2 dir">
      {{ i18nLocal.t('tip.path') }}
      <v-btn color="primary" icon small @click.stop="enterDir(new S3Object({ name: '' }))">
        <v-icon color="primary" small> mdi-home </v-icon>
      </v-btn>
      <span class="ml-2">
        <a v-for="(item, index) in currentDirFiles" :key="index" @click.stop="enterDir(item)">{{ item._name }}/</a>
        <a v-if="currentDirFiles.length === 0" />
      </span>
    </div>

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
      @page-count="pagination.pageCount = $event"
      @toggle-select-all="toggleSelectAll"
    >
      <template #item.name="{ item }">
        <div class="d-flex">
          <v-icon v-if="item.name.split('').pop() === '/'" color="primary" left small> mdi-folder </v-icon>
          <v-icon v-else color="primary" left small> {{ getIconByFileExt(item.name) }} </v-icon>

          <a v-if="item.name.split('').pop() === '/'" class="kubegems__pointer" @click="enterDir(item)">
            {{ item.showName }}
          </a>
          <span v-else>
            {{ item.showName }}
            <v-btn color="primary" depressed icon small @click.stop="previewFile(item)">
              <v-icon color="primary" small> mdi-folder-open </v-icon>
            </v-btn>
          </span>
        </div>
      </template>
      <template #item.lastModified="{ item }">
        <template v-if="item.name.split('').pop() === '/'">-</template>
        <template v-else>
          {{ moment(item.lastModified).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </template>
      <template #item.size="{ item }">
        <span v-if="item.name.split('').pop() !== '/'">
          {{ beautifyFileUnit(item.size, 1) }}
        </span>
        <span v-else> - </span>
        <v-btn color="primary" depressed icon small @click.stop="download(item)">
          <v-icon color="primary" small> mdi-download </v-icon>
        </v-btn>
      </template>
      <template #item.action="{ item }">
        <v-btn class="mx-1" color="error" icon small @click.stop="removeObject(item)">
          <v-icon color="error" small> mdi-delete </v-icon>
        </v-btn>
      </template>
    </v-data-table>

    <Preview ref="preview" :set="set" />
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { beautifyFileUnit, deepCopy } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { ComputedRef, computed, reactive, ref, watch } from 'vue';

  import { S3Object, SetBase } from '../../../../api/base';
  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import Preview from './Preview.vue';
  import Uploader from './Uploader.vue';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();

  const hasPerm = computed(() => {
    if (props.set?.kind === 'dataset' || props.set?.kind === 'modelset') {
      if (props.set?.public) return false;
    }
    if (props.set?.creator === store.state.User.Username) return true;
    return false;
  });

  const dir = ref(query.value.dir || '');

  const headers: ComputedRef<any[]> = computed(() => {
    const items: any[] = [
      { text: i18nLocal.t('table.filename'), value: 'name', align: 'start' },
      // { text: i18nLocal.t('table.content_type'), value: 'contentType', align: 'start' },
      // { text: i18nLocal.t('table.etag'), value: 'etag', align: 'start' },
      { text: i18nLocal.t('table.size'), value: 'size', align: 'end' },
      { text: i18nLocal.t('table.last_modified'), value: 'lastModified', align: 'center' },
    ];
    if (hasPerm.value) {
      items.push({ text: '', value: 'action', align: 'center', width: 20 });
    }
    return items;
  });

  const items = ref<S3Object[]>([]);
  const itemsCopy = ref<S3Object[]>([]);
  let pagination: Pagination<S3Object> = reactive<Pagination<S3Object>>({
    page: 1,
    size: 1000,
    items: [],
    pageCount: 0,
    search: '',
  });

  const getObjects = async (prefix = '', noprocessing = false) => {
    const data = await new SetBase(props.set).getObjectList(prefix || dir.value, { noprocessing: noprocessing });
    items.value = (data || []).map((d) => {
      d.showName = d.name.replace(prefix || dir.value, '').replace('/', '');
      return d;
    });
    itemsCopy.value = deepCopy(items.value);
  };

  watch(
    () => props.set,
    async (newVal) => {
      if (newVal && newVal.name) await getObjects();
    },
    { deep: true, immediate: true },
  );

  const getIconByFileExt = (file: string): string => {
    const ext = file.split('.')?.pop()?.toLowerCase();
    switch (ext) {
      case 'html':
      case 'htm':
        return 'mdi-language-html5';
      case 'js':
        return 'mdi-language-javascript';
      case 'ts':
        return 'mdi-language-typescript';
      case 'md':
        return 'mdi-language-markdown';
      case 'png':
      case 'svg':
      case 'jpg':
      case 'jpeg':
      case 'gif':
        return 'mdi-file-image';
      case 'xls':
        return 'mdi-file-excel';
      case 'go':
        return 'mdi-language-go';
      case 'json':
        return 'mdi-code-json';
      case 'java':
        return 'mdi-language-java';
      case 'python':
        return 'mdi-language-python';
      case 'php':
        return 'mdi-language-php';
      case 'log':
        return 'mdi-text-box-outline';
      case 'ico':
        return 'mdi-star';
      default:
        return 'mdi-file-document-outline';
    }
  };

  const removeObject = (item: S3Object) => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.file')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('tip.file')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new SetBase(props.set).removeObjects({
            readonly: false,
            path: item.name,
            recursive: true,
          });
          getObjects();
        }
      },
    });
  };

  const selectedObjectList = ref<S3Object[]>([]);
  const toggleSelectAll = (params: { items: S3Object[]; value: boolean }): void => {
    if (params.value) {
      selectedObjectList.value = deepCopy(params.items);
    } else {
      selectedObjectList.value = [];
    }
  };
  const selected = (params: { item: S3Object; value: boolean }): void => {
    const index = selectedObjectList.value.findIndex((u) => {
      return u.name === params.item.name;
    });
    if (params.value) {
      if (index === -1) selectedObjectList.value.push(params.item);
    } else {
      if (index > -1) selectedObjectList.value.splice(index, 1);
    }
  };

  const batchDeleteObjects = (): void => {
    if (selectedObjectList.value.length === 0) {
      store.commit('SET_SNACKBAR', {
        text: i18n.t('tip.batch_select_c', [i18nLocal.t('tip.file')]),
        color: 'warning',
      });
      return;
    }
    const resources: string[] = selectedObjectList.value.map((c: S3Object) => c.name);
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.batch_delete_c', [i18nLocal.t('tip.file')]),
      content: {
        text: `${resources.join(',')}`,
        type: 'batch_delete',
        one: resources.length === 1 ? resources[0] : undefined,
        status: {},
        tip: `${i18n.t('operate.delete')}`,
      },
      param: {},
      doFunc: async (): Promise<void> => {
        for (const index in selectedObjectList.value) {
          const file = selectedObjectList.value[index];
          try {
            await new SetBase(props.set).removeObjects({
              readonly: false,
              path: file.name,
              recursive: true,
            });
            store.commit('SET_CONFIRM_STATUS', {
              key: file.name,
              value: true,
            });
          } catch {
            store.commit('SET_CONFIRM_STATUS', {
              key: file.name,
              value: false,
            });
          }
        }
        getObjects();
      },
    });
  };

  const preview = ref<any>(void 0);
  const previewFile = (item: S3Object) => {
    preview.value.init(item);
    preview.value.open();
  };

  const currentDirFiles = computed(() => {
    const pathSplit = dir.value.split('/').filter((f) => Boolean(f));
    const dirs: any = [];
    Array.from({ length: pathSplit.length }, (v, i) => i).forEach((index) => {
      const dir = pathSplit
        .map((p, i) => {
          if (i <= index) return p;
        })
        .join('/');
      const path = (`${dir}` as any).replaceAll('//', '/');
      dirs.push({
        _name: pathSplit[index],
        name: path.endsWith('/') ? path : `${path}/`,
      });
    });
    return dirs;
  });

  const enterDir = (item: S3Object) => {
    dir.value = item.name;
    getObjects(item.name, true);
    router.replace({ query: { ...query.value, dir: item.name } });
  };

  const download = (item: S3Object) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      'GET',
      `${window.location.origin}/api/v1/pai/tenants/${props.set?.tenant}/regions/${props.set?.region}/${
        props.set?.kind
      }/${props.set?.name}/download-object/${item.name}?token=${store.state.JWT || ''}`,
      true,
    );
    xhr.responseType = 'blob';

    xhr.onload = function () {
      if (xhr.status === 200) {
        const blob = xhr.response;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.name;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        console.error('Failed to download file. Status: ' + xhr.status);
      }
    };
    xhr.send();
  };

  const batchDownloadObjects = (): void => {
    if (selectedObjectList.value.length === 0) {
      store.commit('SET_SNACKBAR', {
        text: i18n.t('tip.batch_select_c', [i18nLocal.t('tip.file')]),
        color: 'warning',
      });
      return;
    }
    const resources: string[] = selectedObjectList.value.map((c: S3Object) => c.name);
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('tip.batch_download_c', [i18nLocal.t('tip.file')]),
      content: {
        text: `${resources.join('<br />')}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async (): Promise<void> => {
        for (const index in selectedObjectList.value) {
          const file = selectedObjectList.value[index];
          try {
            download(file);
          } catch {
            //
          }
        }
      },
    });
  };
</script>

<style lang="scss" scoped>
  .dir {
    line-height: 28px;
  }
</style>
