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
    :close-delay="200"
    :close-on-content-click="false"
    nudge-bottom="5px"
    offset-y
    open-on-click
    origin="top center"
    transition="scale-transition"
  >
    <template #activator="{ on }">
      <v-btn class="mr-2" color="primary" depressed small v-on="on">
        <v-icon color="white" small> mdi-upload </v-icon>
        {{ onlyDir ? i18nLocal.t('tip.upload_dir') : i18nLocal.t('tip.upload') }}
      </v-btn>
    </template>
    <v-card flat width="350">
      <v-card-text class="pa-3">
        <input :id="onlyDir ? 's3dir' : 's3file'" class="filepond" name="filepond" type="file" />
      </v-card-text>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import * as FilePond from 'filepond';
  import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size';
  import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
  import en_en from 'filepond/locale/en-en.js';
  import ja_ja from 'filepond/locale/ja-ja.js';
  import zh_cn from 'filepond/locale/zh-cn.js';
  import zh_tw from 'filepond/locale/zh-tw.js';
  import { reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';

  import 'filepond/dist/filepond.min.css';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
      directory?: string;
      onlyDir?: boolean;
    }>(),
    {
      set: void 0,
      directory: '/',
      onlyDir: false,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();

  const state = reactive({
    menu: false,
  });

  const localeMap = {
    'zh-Hans': zh_cn,
    'zh-Hant': zh_tw,
    ja: ja_ja,
    en: en_en,
  };

  FilePond.registerPlugin(FilePondPluginFileValidateType, FilePondPluginFileValidateSize);
  watch(
    () => state.menu,
    (newVal) => {
      if (newVal) {
        const _time = setInterval(() => {
          const ele = document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'}`);
          if (ele) {
            clearInterval(_time);
            initFilePond();
          }
        }, 50);
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const emit = defineEmits(['refresh']);

  const filepond = ref<any>(void 0);
  const initFilePond = () => {
    if (filepond.value) return;
    FilePond.setOptions(localeMap[store.state.Locale || 'zh-Hans']);
    filepond.value = FilePond.create(document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'}`) as any, {
      labelIdle: props.onlyDir ? i18nLocal.t('tip.dir_upload').toString() : i18nLocal.t('tip.file_upload').toString(),
      maxFileSize: '10240MB',
      minFileSize: '0KB',
      allowFileSizeValidation: true,
      allowMultiple: true,
      // chunkUploads: true,
      // chunkSize: 100000000,
      allowRevert: true,
      allowDirectoriesOnly: props.onlyDir,
      maxParallelUploads: 5,
      credits: false,
      server: {
        process: (fieldName, file, metadata, load, error, progress, abort) => {
          const formData = new FormData();
          formData.append(`${props.directory}${(file as any)?.webkitRelativePath || file?.name}`, file);

          const request = new XMLHttpRequest();

          request.open(
            'PUT',
            `/api/v1/pai/tenants/${props.set?.tenant}/regions/${props.set?.region}/${props.set?.kind}/${props.set?.name}/object?readonly=false`,
          );

          request.setRequestHeader('Authorization', `Bearer ${store.state.JWT}`);

          request.upload.onprogress = (e) => {
            progress(e.lengthComputable, e.loaded, e.total);
          };

          request.onload = function () {
            if (request.status >= 200 && request.status < 300) {
              load(request.responseText);
              emit('refresh');
            } else {
              error('error');
            }
          };

          request.send(formData);

          return {
            abort: () => {
              request.abort();
              abort();
            },
          };
        },
        revert: null,
      },
    });
  };
</script>

<style lang="scss" scoped>
  .uploader {
    &__title {
      font-size: 13px;
      font-weight: 500;
    }
  }
</style>
