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
    icon="tabler:text-scan-2"
    :title="i18nLocal.t('tip.preview')"
    :width="1200"
    @reset="reset"
  >
    <template #content>
      <div class="text-body-1 text--primary py-1 ml-2">{{ i18nLocal.t('table.filename') }}:{{ file.showName }}</div>
      <div class="text-body-1 text--primary py-1 ml-2">
        {{ i18nLocal.t('table.size') }}:{{ beautifyFileUnit(file.size) }}
      </div>

      <div class="ma-2">
        <template v-if="canPreview">
          <img
            v-if="['gif', 'jpg', 'jpeg', 'png'].indexOf(fileExt) > -1"
            :src="`data:image/${fileExt};base64,${content}`"
            :style="{ maxWidth: '60%', marginLeft: '20%' }"
          />
          <div v-else-if="fileExt === 'svg'" :style="{ maxWidth: '60%', marginLeft: '20%' }" v-html="content" />
          <div v-else-if="fileExt === 'md'" :style="{ maxHeight: `600px`, overflowY: 'auto' }">
            <Markdown :content="content" />
          </div>
          <BaseACEEditor
            v-else
            v-model="content"
            :class="`rounded-0 clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
            :height="`${600}px`"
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
  import { useStore } from '@kubegems/extension/store';
  import { beautifyFileUnit, sleep } from '@kubegems/libs/utils/helpers';
  import { Base64 } from 'js-base64';
  import { reactive, ref } from 'vue';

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

  const content = ref('');
  const file = ref<S3Object>(new S3Object());
  const fileExt = ref('');
  const canPreview = ref(true);
  const isLarge = ref(false);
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
        'csv',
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
        'ico',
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
    try {
      if (fileExt.value === 'svg') {
        content.value = Base64.decode(data);
      } else if (['gif', 'jpg', 'jpeg', 'png', 'svg'].indexOf(fileExt.value) > -1) {
        content.value = data;
      } else {
        if (data) content.value = Base64.decode(data);
        else content.value = '';
      }
    } catch (e) {
      content.value = data;
    }
  };

  defineExpose({
    open,
    init,
  });

  const reset = async () => {
    state.dialog = false;
    await sleep(200);
    content.value = '';
    canPreview.value = true;
    isLarge.value = false;
  };
</script>
