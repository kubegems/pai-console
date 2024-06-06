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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-checkbox-blank-outline"
    :title="i18nLocal.t('tip.preview')"
    :width="1400"
    @reset="reset"
  >
    <template #content>
      <div class="text-body-1 text--primary py-1 mx-2 mb-3">
        <div class="float-left">
          {{ i18nLocal.t('table.filename') }}:{{ file.showName }}({{ beautifyFileUnit(file.size) }})
        </div>
        <div class="text-body-1 text--primary float-right">
          <template v-if="['csv'].indexOf(fileExt) > -1">
            {{ i18nLocal.t('tip.view_origin') }}<a @click.stop="reback">{{ i18nLocal.t('tip.click') }}</a>
            {{ i18nLocal.t('tip.reback') }}
          </template>
          <template v-else-if="['json'].indexOf(fileExt) > -1">
            {{ i18nLocal.t('tip.no_format') }}<a @click.stop="format">{{ i18nLocal.t('tip.click') }}</a>
            {{ i18nLocal.t('tip.format') }}
          </template>
          <template v-else-if="notTxt.indexOf(fileExt) === -1">
            {{ i18nLocal.t('tip.code_error') }}<a @click.stop="convertContent">{{ i18nLocal.t('tip.click') }}</a>
            {{ i18nLocal.t('tip.code_trs') }}
          </template>
        </div>
        <div class="kubegems__clear-float" />
      </div>

      <div class="ma-2">
        <template v-if="canPreview">
          <img
            v-if="['gif', 'jpg', 'jpeg', 'png', 'ico'].indexOf(fileExt) > -1"
            :src="`data:image/${fileExt};base64,${content}`"
            :style="{ maxWidth: '60%', marginLeft: '20%' }"
          />
          <div v-else-if="fileExt === 'svg'" :style="{ maxWidth: '60%', marginLeft: '20%' }" v-html="content" />
          <div v-else-if="fileExt === 'md'" :style="{ maxHeight: `600px`, overflowY: 'auto' }">
            <Markdown :content="content" />
          </div>
          <video
            v-else-if="['mp4', 'ogg', 'mebm'].indexOf(fileExt) > -1"
            ref="video"
            :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
            controls
            :style="{ width: '100%' }"
          >
            <source v-if="content" :src="`data:video/${fileExt};base64,${content}`" />
            Your browser does not support the video tag.
          </video>
          <div
            v-else-if="['flv', 'avi', 'wmv', '3gp', 'mov', 'mkv'].indexOf(fileExt) > -1"
            :style="{ position: 'relative' }"
          >
            <video
              ref="video"
              :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              controls
              :style="{ width: '100%' }"
            >
              <source v-if="convertedVideo" :src="convertedVideo" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div v-if="!convertedVideo" class="convert">
              <div class="text-body-1">{{ i18nLocal.t('tip.video_loading') }} {{ convertedVideoProgress }}%</div>
            </div>
          </div>
          <audio
            v-else-if="['mp3', 'wav', 'aac', 'ogg', 'm4a', 'flac'].indexOf(fileExt) > -1"
            ref="audio"
            :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')} mt-4`"
            controls
            :style="{ width: '100%' }"
          >
            <source v-if="content" :src="`data:audio/${fileExt};base64,${content}`" />
            Your browser does not support the audio tag.
          </audio>
          <div v-else-if="['csv'].indexOf(fileExt) > -1" class="mx-4">
            <v-simple-table dense>
              <tbody>
                <tr v-for="(row, index) in content" :key="index">
                  <td v-for="(cell, i) in row" :key="`col_${i}`">{{ cell }}</td>
                </tr>
              </tbody>
            </v-simple-table>
          </div>
          <template v-else>
            <BaseACEEditor
              v-model="content"
              :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              :height="`${550}px`"
              :lang="langMap[fileExt] || 'plain_text'"
              :options="{
                tabSize: 2,
                fontSize: 12,
                printMarginColumn: 100,
                showPrintMargin: false,
                wrap: true,
                readOnly: true,
              }"
              @keydown.stop
            />
          </template>
        </template>
        <div v-else class="text-h6 text--primary text-center my-16">
          <span v-if="!isLarge">
            {{ i18nLocal.t('tip.no_preview') }}
          </span>
          <span v-else>
            {{ i18nLocal.t('tip.size_large') }}
          </span>
        </div>
      </div>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
  import { useStore } from '@kubegems/extension/store';
  import { beautifyFileUnit, sleep } from '@kubegems/libs/utils/helpers';
  import { Base64 } from 'js-base64';
  import Papa from 'papaparse';
  import { onUnmounted, reactive, ref } from 'vue';

  import { S3Object, SetBase } from '../../../../api/base';
  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import Markdown from './Markdown.vue';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
  });

  const open = () => {
    state.dialog = true;
  };

  const langMap = {
    html: 'html',
    json: 'json',
    java: 'java',
    sh: 'sh',
    py: 'python',
    go: 'golang',
    css: 'css',
    js: 'javascript',
    ts: 'javascript',
    sass: 'sass',
    scss: 'scss',
    xml: 'xml',
    ini: 'properties',
    toml: 'properties',
  };

  const mediaTypeMap = {
    flv: 'video/x-flv',
    mov: 'video/quicktime',
    mkv: 'video/x-matroska',
    avi: 'video/x-msvideo',
    '3gp': 'video/3gpp',
    wmv: 'video/x-ms-wmv',
  };

  const originContent = ref('');
  const content = ref<any>('');
  const file = ref<S3Object>(new S3Object());
  const fileExt = ref('');
  const canPreview = ref(true);
  const isLarge = ref(false);
  const convertedVideo = ref<any>(void 0);
  const convertedVideoProgress = ref(0);
  const ffmpeg = ref<any>(void 0);
  const init = async (_file: S3Object) => {
    file.value = _file;
    const ext = _file.name.split('.')?.pop()?.toLowerCase() || '';
    fileExt.value = ext;
    if (
      [
        'doc',
        'docx',
        'pdf',
        'dmg',
        'exe',
        'xls',
        'xlsx',
        'ppt',
        'pptx',
        'safetensors',
        'gguf',
        'parquet',
        'ckpt',
        'h5',
        'pb',
        'otf',
        'ttf',
        'zip',
      ].indexOf(ext) > -1
    ) {
      canPreview.value = false;
      return;
    }
    if (_file.size > 1024 * 1024 * 10) {
      canPreview.value = false;
      isLarge.value = true;
      return;
    }
    const data = await new SetBase(props.set).getObjectContent(_file.name);
    originContent.value = data;
    try {
      if (fileExt.value === 'svg') {
        content.value = Base64.decode(data);
      } else if (['flv', 'avi', 'mkv', 'mov', 'wmv', '3gp'].indexOf(fileExt.value) > -1) {
        ffmpeg.value = createFFmpeg({
          log: false,
          corePath: '/ffmpeg/ffmpeg-core.js',
        });

        ffmpeg.value.setProgress(({ ratio }) => {
          convertedVideoProgress.value = Math.floor(ratio * 100);
        });
        await ffmpeg.value.load();
        ffmpeg.value.FS(
          'writeFile',
          `input.${fileExt.value}`,
          await fetchFile(`data:${mediaTypeMap[fileExt.value]};base64,${data}`),
        );
        await ffmpeg.value.run('-i', `input.${fileExt.value}`, 'output.mp4');
        const _data = ffmpeg.value.FS('readFile', 'output.mp4');
        const blob = new Blob([_data.buffer], { type: 'video/mp4' });
        convertedVideo.value = URL.createObjectURL(blob);
      } else if (['csv'].indexOf(fileExt.value) > -1) {
        paresCSV(Base64.decode(data));
      } else if (
        ['gif', 'jpg', 'jpeg', 'png', 'svg', 'mp4', 'mp3', 'wav', 'aac', 'ogg', 'm4a', 'flac', 'mpeg', 'ico'].indexOf(
          fileExt.value,
        ) > -1
      ) {
        content.value = data;
      } else {
        if (data) content.value = Base64.decode(data);
        else content.value = '';
      }
    } catch (e) {
      console.log(e);
      content.value = data;
    }
  };

  const convertJSONToCSV = (jsonData) => {
    const header = Object.keys(jsonData[0]).join(',') + '\n';
    const rows = jsonData.map((obj) => Object.values(obj).join(',')).join('\n');
    return header + rows;
  };

  const convertContent = () => {
    const arr = Base64.toUint8Array(originContent.value);
    content.value = new TextDecoder('gbk').decode(arr);
  };

  const format = () => {
    try {
      const _json = JSON.parse(content.value);
      if (Array.isArray(_json)) {
        fileExt.value = 'csv';
        const csv = convertJSONToCSV(_json);
        paresCSV(csv);
      } else {
        store.commit('SET_SNACKBAR', {
          text: i18nLocal.t('tip.format_error'),
          color: 'error',
        });
      }
    } catch (e) {
      console.log(e);
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.format_error'),
        color: 'error',
      });
    }
  };

  const reback = () => {
    content.value = Base64.decode(originContent.value);
    fileExt.value = 'json';
  };

  const notTxt = [
    'gif',
    'jpg',
    'jpeg',
    'png',
    'svg',
    'mp4',
    'mp3',
    'wav',
    'aac',
    'ogg',
    'm4a',
    'flac',
    'mpeg',
    'ico',
    'flv',
    'avi',
    'mkv',
    'mov',
    'wmv',
    '3gp',
    'svg',
    'doc',
    'docx',
    'pdf',
    'dmg',
    'exe',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'safetensors',
    'gguf',
    'parquet',
    'ckpt',
    'h5',
    'pb',
    'otf',
    'ttf',
    'zip',
  ];

  const paresCSV = (data) => {
    Papa.parse(data, {
      header: false,
      dynamicTyping: true,
      complete: (results) => {
        content.value = results.data;
      },
      error: (error) => {
        console.error(error);
      },
    });
  };

  const disposeFFmpeg = () => {
    if (ffmpeg.value) {
      ffmpeg.value.FS('unlink', 'output.mp4');
      ffmpeg.value.exit();
    }
  };

  defineExpose({
    open,
    init,
  });

  onUnmounted(() => {
    disposeFFmpeg();
  });

  const audio = ref<any>(void 0);
  const video = ref<any>(void 0);
  const emit = defineEmits(['refreshKey']);
  const reset = async () => {
    state.dialog = false;
    await sleep(200);
    content.value = '';
    canPreview.value = true;
    isLarge.value = false;
    fileExt.value = '';

    if (audio.value) {
      audio.value.pause();
    }
    if (video.value) {
      video.value.pause();
    }

    emit('refreshKey');
  };
</script>

<style lang="scss" scoped>
  .convert {
    position: absolute;
    color: white;
    top: 12px;
    left: 12px;
  }
</style>
