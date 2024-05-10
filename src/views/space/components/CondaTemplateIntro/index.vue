<!--
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
    icon="tabler:info-square-rounded"
    :title="i18nLocal.t('tip.introduction')"
    :width="1400"
    @reset="reset"
  >
    <template #content>
      <div class="pa-3">
        <v-row>
          <v-col cols="4">
            <Info :template="obj" />
          </v-col>
          <v-col cols="8">
            <v-card class="pa-3" outlined :style="{ height: '700px', overflowY: 'auto' }">
              <div v-highlight class="markdown-body">
                <div v-if="online || hasMD" v-html="content" />
                <template v-else>
                  <component :is="componentValue" v-if="componentValue" />
                  <div v-else>{{ i18nLocal.t('tip.no_docs') }}</div>
                </template>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </div>
    </template>
    <template v-if="!state.inited && meta.admin" #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        <BaseIcon class="mr-1" height="22px" icon="tabler:square-rounded-check" width="22px" />
        {{ i18nLocal.t('operate.init') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useMeta } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';
  import { deepCopy, htmlDecodeByRegExp } from '@kubegems/libs/utils/helpers';
  import MarkdownIt from 'markdown-it';
  import { computed, reactive, ref } from 'vue';

  import { Conda } from '../../../../api/conda';
  import { Template } from '../../../../api/template';
  import {
    COLOSSALAI,
    LLAMAFACTORY,
    MODELSCOPE,
    PADDLEPADDLE,
    PYTORCH,
    STABLEDIFFUSION,
    TENSORFLOW,
    TRANSFORMERS,
  } from '../../../../constants/template';
  import { useI18n } from '../../i18n';
  // @ts-ignore
  import ColossalAI from './ColossalAI.md';
  import Info from './Info.vue';
  // @ts-ignore
  import LLaMaFactory from './LLaMaFactory.md';
  // @ts-ignore
  import ModelScope from './ModelScope.md';
  // @ts-ignore
  import PaddlePaddle from './PaddlePaddle.md';
  // @ts-ignore
  import PyTorch from './PyTorch.md';
  // @ts-ignore
  import StableDiffusion from './StableDiffusion.md';
  // @ts-ignore
  import TensorFlow from './TensorFlow.md';
  // @ts-ignore
  import Transformers from './Transformers.md';

  const i18nLocal = useI18n();
  const store = useStore();
  const meta = useMeta();

  const state = reactive({
    dialog: false,
    inited: false,
  });

  const online = (import.meta as any).env.VUE_APP_ONLINE === 'true';

  const mdMap = {
    LLAMAFACTORY: LLAMAFACTORY,
    MODELSCOPE: MODELSCOPE,
    COLOSSALAI: COLOSSALAI,
    TRANSFORMERS: TRANSFORMERS,
    PADDLEPADDLE: PADDLEPADDLE,
    STABLEDIFFUSION: STABLEDIFFUSION,
    TENSORFLOW: TENSORFLOW,
    PYTORCH: PYTORCH,
  };

  const obj = ref<any>({});
  const content = ref('');
  const hasMD = ref(false);
  const open = (item: Template, _inited = false) => {
    obj.value = deepCopy(item);
    state.dialog = true;
    state.inited = _inited;

    const _md = item?.annotations?.[`pai.${KUBEGEMS_GROUP}/description-markdown-url`];
    const md = _md || mdMap[obj.value.name.toLocaleUpperCase().replaceAll('-', '').replaceAll('_', '')] || '';
    if (online && md) {
      fetch(md)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.text();
        })
        .then((data) => {
          const res = new MarkdownIt().render(data);
          content.value = htmlDecodeByRegExp(res, md);
        });
    } else {
      const _content = item?.annotations?.[`pai.${KUBEGEMS_GROUP}/description-markdown`];
      if (_content) {
        hasMD.value = true;
        const res = new MarkdownIt().render(_content);
        content.value = htmlDecodeByRegExp(res, md);
      } else {
        content.value = i18nLocal.t('tip.no_docs').toString();
      }
    }
  };

  defineExpose({
    open,
  });

  const reset = () => {
    state.dialog = false;
    content.value = '';
    hasMD.value = false;
  };

  const emit = defineEmits(['refresh']);
  const confirm = async () => {
    obj.value.public = true;
    await new Conda(obj.value).addConda();
    state.dialog = false;
    emit('refresh');
  };

  const componentValue = computed(() => {
    const _name = obj.value.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '');
    if (_name === 'llamafactory') return LLaMaFactory;
    if (_name === 'colossalai') return ColossalAI;
    if (_name === 'modelscope') return ModelScope;
    if (_name === 'transformers') return Transformers;
    if (_name === 'paddlepaddle') return PaddlePaddle;
    if (_name === 'stablediffusion') return StableDiffusion;
    if (_name === 'tensorFlow') return TensorFlow;
    if (_name === 'pytorch') return PyTorch;
    return void 0;
  });
</script>
