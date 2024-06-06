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
    :close-on-click="false"
    :close-on-content-click="false"
    nudge-bottom="5px"
    offset-y
    open-on-click
    origin="top center"
    transition="scale-transition"
  >
    <template #activator="{ on }">
      <v-btn class="mr-2" color="primary" small text v-on="on" @click.stop="open">
        {{ onlyDir ? i18nLocal.t('tip.upload_dir') : i18nLocal.t('tip.upload') }}
      </v-btn>
    </template>
    <v-card flat>
      <v-card-text class="px-3 pt-3 pb-0">
        <input :id="onlyDir ? 's3dir' : 's3file'" class="filepond" name="filepond" type="file" />
      </v-card-text>
      <v-card-actions v-if="fileLoading" class="pt-2 px-3 pb-5">
        <div class="text-center d-flex justify-center" :style="{ width: '100%' }">
          <img class="mr-2" height="24px" src="/img/loading.gif" />
          {{ i18nLocal.t('tip.file_init') }}
        </div>
      </v-card-actions>
      <v-card-actions class="pt-0 px-3 pb-3">
        <div class="text-body-2 text--primary d-flex">
          {{ i18nLocal.t('tip.upload_progress') }}
          {{ fileProgress }}/{{ fileCount }}
          {{ i18nLocal.t('tip.success') }}
          {{ fileSuccess }}
        </div>
        <v-spacer />
        <v-btn color="error" small text @click.stop="close">
          {{ i18n.t('operate.close') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import {
    AbortMultipartUploadCommand,
    CompleteMultipartUploadCommand,
    CreateMultipartUploadCommand,
    PutObjectCommand,
    S3Client,
    UploadPartCommand,
  } from '@aws-sdk/client-s3';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import AbortController from 'abort-controller';
  import { onUnmounted, reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import * as FilePond from './filepond/filepond.esm.js';
  import en_en from './filepond/locale/en-en.js';
  import ja_ja from './filepond/locale/ja-ja.js';
  import zh_cn from './filepond/locale/zh-cn.js';
  import zh_tw from './filepond/locale/zh-tw.js';

  import './filepond/filepond.min.css';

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
  const i18n = useGlobalI18n();

  const state = reactive({
    menu: false,
  });

  const localeMap = {
    'zh-Hans': zh_cn,
    'zh-Hant': zh_tw,
    ja: ja_ja,
    en: en_en,
  };

  const emit = defineEmits(['refresh', 'trigger']);

  const controller = new AbortController();
  const signal = controller.signal;

  const filepond = ref<any>(void 0);
  const fileCount = ref(0);
  const fileSuccess = ref(0);
  const fileProgress = ref(0);
  const fileLoading = ref(false);
  const s3Client = ref<any>(void 0);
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

        if (!s3Client.value)
          s3Client.value = new S3Client({
            endpoint: props.set?.status.host,
            region: 'us-east-1',
            credentials: {
              accessKeyId: props.set?.status.readWriteUserName,
              secretAccessKey: props.set?.status.readWritePassword,
            },
            forcePathStyle: true,
          } as any);
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const fileChange = () => {
    const files = document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'} .filepond--browser`)?.files;
    if (files?.length > 0) {
      fileCount.value = files?.length;
      fileSuccess.value = 0;
      fileProgress.value = 0;
      fileLoading.value = true;
      filepond.value?.removeFiles({ remove: true });
    }
  };

  const abortChunkUpload = (key, id) => {
    s3Client.value.send(
      new AbortMultipartUploadCommand({
        Bucket: props.set?.status.bucket,
        Key: key,
        UploadId: id,
      }),
    );
  };

  const reloadTip = (event: any) => {
    if (filepond.value && fileProgress.value !== fileSuccess.value) {
      event.returnValue = i18nLocal.t('tip.refresh_tip').toString();
    }
  };

  const clear = () => {
    const browser = document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'} .filepond--browser`);
    if (browser) browser.removeEventListener('change', fileChange);

    Object.keys(uploadIdMap.value).forEach((k) => {
      uploadIdMap.value[k].upload = false;
      abortChunkUpload(k, uploadIdMap.value[k].id);
    });
    controller.abort();
    uploadIdMap.value = {};
    if (filepond.value) {
      filepond.value.removeFiles({ remove: true });
      filepond.value.destroy();
    }
  };

  const confirm = () => {
    clear();
  };

  window.addEventListener('beforeunload', reloadTip);

  const uploadIdMap = ref({});
  onUnmounted(() => {
    confirm();
    window.removeEventListener('beforeunload', reloadTip);
  });

  const open = () => {
    state.menu = true;
    emit('trigger', props.onlyDir ? 'dir' : 'file');
  };

  const close = () => {
    state.menu = false;
    fileLoading.value = false;
    emit('refresh');
  };
  defineExpose({ close });

  const initFilePond = () => {
    if (filepond.value) return;
    (FilePond as any)?.setOptions(localeMap[store.state.Locale || 'zh-Hans']);
    filepond.value = (FilePond as any)?.create(
      document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'}`) as any,
      {
        labelIdle: props.onlyDir ? i18nLocal.t('tip.dir_upload').toString() : i18nLocal.t('tip.file_upload').toString(),
        allowMultiple: true,
        chunkUploads: true,
        chunkSize: 16 * 1024 * 1024,
        allowRevert: true,
        allowDirectoriesOnly: props.onlyDir,
        maxParallelUploads: 5,
        allowProcess: true,
        credits: false,
        itemInsertInterval: 15,
        server: {
          process: (fieldName, file, metadata, load, error, progress, abort, transfer, options) => {
            const uploadChunk = async (_file, _chunkSize) => {
              try {
                const createMultipartUploadResponse = await s3Client.value.send(
                  new CreateMultipartUploadCommand({
                    Bucket: props.set?.status.bucket,
                    Key: `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`,
                  }),
                );

                const uploadId = createMultipartUploadResponse.UploadId;
                uploadIdMap.value[`${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`] = {
                  id: uploadId,
                  upload: true,
                };
                const partSize = _chunkSize;
                let parts: any = [];

                fileProgress.value += 1;

                const uploadProgress: any = [];
                const _parallel = async (_partNumber, _uploadId, _part) => {
                  const key = `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`;
                  if (uploadIdMap.value[key] && uploadIdMap.value[key].upload) {
                    const uploadPartResponse = await s3Client.value.send(
                      new UploadPartCommand({
                        Bucket: props.set?.status.bucket,
                        Key: `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`,
                        PartNumber: _partNumber,
                        UploadId: _uploadId,
                        Body: _part,
                      }),
                    );

                    parts.push({ PartNumber: _partNumber, ETag: uploadPartResponse.ETag });
                    uploadProgress.push(1);
                  }
                };

                const _progress = setInterval(async () => {
                  progress(true, uploadProgress.length, totalChunks);
                  if (uploadProgress.length === totalChunks) {
                    clearInterval(_progress);
                  }
                }, 500);

                let params: any = [];
                let index = 0;
                for (let i = 0; i < file.size; i += partSize) {
                  const partNumber = Math.floor(i / partSize) + 1;
                  const part = file.slice(i, i + partSize);

                  params.push([partNumber, uploadId, part]);
                  index++;
                  if (index % 10 === 0) {
                    await Promise.all(
                      Array.from({ length: 10 }, (v, i) => i).map(async (idx) => {
                        await _parallel(...params[idx]);
                      }),
                    );
                    params = [];
                  }
                }

                if (params.length > 0) {
                  await Promise.all(
                    Array.from({ length: params.length }, (v, i) => i).map(async (idx) => {
                      await _parallel(...params[idx]);
                    }),
                  );
                }

                const key = `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`;
                if (uploadIdMap.value[key] && uploadIdMap.value[key].upload) {
                  uploadIdMap.value[key].upload = false;
                  parts = parts.sort((a, b) => a.PartNumber - b.PartNumber);
                  await s3Client.value.send(
                    new CompleteMultipartUploadCommand({
                      Bucket: props.set?.status.bucket,
                      Key: `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`,
                      UploadId: uploadId,
                      MultipartUpload: { Parts: parts },
                    }),
                  );

                  load(_file.name);
                  fileSuccess.value += 1;
                  if (fileSuccess.value >= fileCount.value) {
                    store.commit('SET_IN_UPLOAD', false);
                  }
                }
              } catch (err) {
                if (err?.status !== 408) error(err);
              }
            };

            const upload = (_file) => {
              const uploadParams = {
                Bucket: props.set?.status.bucket,
                Key: `${props.directory}${(_file as any)?.webkitRelativePath || _file?.name}`,
                Body: _file,
                $metadata: { signal },
              };
              const uploadCommand = new PutObjectCommand(uploadParams);
              fileProgress.value += 1;
              s3Client.value
                .send(uploadCommand)
                .then(() => {
                  load(_file.name);
                  fileSuccess.value += 1;
                  if (fileSuccess.value >= fileCount.value) {
                    store.commit('SET_IN_UPLOAD', false);
                  }
                })
                .catch((err) => {
                  if (err?.status !== 408) error(err);
                });
            };

            const totalChunks = Math.ceil(file.size / options.chunkSize) || 1;
            if (totalChunks > 1) {
              uploadChunk(file, options.chunkSize);
            } else {
              upload(file);
            }

            return {
              abort: () => {
                abort();
              },
            };
          },
          remove: null,
          revert: null,
        },
      },
    );

    filepond.value.on('initfile', () => {
      fileLoading.value = false;
      store.commit('SET_IN_UPLOAD', true);
    });

    filepond.value.on('warning', (warning) => {
      store.commit('SET_SNACKBAR', {
        text: warning?.body || warning?.message || 'unknown',
        color: 'warning',
      });
      fileLoading.value = false;
    });

    filepond.value.on('error', (error) => {
      store.commit('SET_SNACKBAR', {
        text: error?.body || error?.message || 'error',
        color: 'error',
      });
      fileLoading.value = false;
    });

    filepond.value.on('init', () => {
      const fileItemsScroller = document.querySelector(
        `#${props.onlyDir ? 's3dir' : 's3file'} .filepond--list-scroller`,
      );
      fileItemsScroller?.classList.add('v-virtual-scroll');
      fileItemsScroller?.classList.add('uploader__height');

      const fileItemsList = document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'} .filepond--list`);
      fileItemsList?.classList.add('v-virtual-scroll__container');

      const browser = document.querySelector(`#${props.onlyDir ? 's3dir' : 's3file'} .filepond--browser`);
      if (browser) browser.addEventListener('change', fileChange);
    });

    filepond.value.on('processfile', (error, file) => {
      if (error) {
        filepond.value?.moveFile(file, 0);
      } else {
        if (fileCount.value < 300) filepond.value.removeFile(file, { remove: true });
      }
    });

    filepond.value.on('processfileabort', (file) => {
      const key = `${props.directory}${(file as any).file?.webkitRelativePath || file.file?.name}`;
      if (uploadIdMap.value[key] && uploadIdMap.value[key].upload) {
        uploadIdMap.value[key].upload = false;
        abortChunkUpload(key, uploadIdMap.value[key].id);
      }
    });

    filepond.value.on('removefile', (error, file) => {
      if (!error && file.status !== 5 && file.status !== 2) fileCount.value -= 1;
      const key = `${props.directory}${(file as any).file?.webkitRelativePath || file.file?.name}`;
      if (uploadIdMap.value[key] && uploadIdMap.value[key].upload) {
        uploadIdMap.value[key].upload = false;
        abortChunkUpload(key, uploadIdMap.value[key].id);
      }
    });

    filepond.value.on('addfile', (error, file) => {
      if (!error && file.file?.name?.startsWith('.')) {
        filepond.value.removeFile(file, { remove: true });
      }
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

  .chill {
    will-change: transform !important;
  }
</style>

<style>
  .uploader__height {
    max-height: 500px;
    overflow: initial;
  }

  #s3dir li {
    left: 0;
    position: absolute;
    right: 0;
  }

  #s3file li {
    left: 0;
    position: absolute;
    right: 0;
  }
</style>
