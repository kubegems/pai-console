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
            <Info :intro="obj" />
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
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';
  import { deepCopy, htmlDecodeByRegExp } from '@kubegems/libs/utils/helpers';
  import MarkdownIt from 'markdown-it';
  import { computed, reactive, ref } from 'vue';

  import { JobTemplate } from '../../../../api/jobtemplate';
  import { COLOSSALAI, DEEPSPEED, LLAMAFACTORY, MEGATRON, MINDSPORE } from '../../../../constants/template';
  import { useI18n } from '../../i18n';
  // @ts-ignore
  import ColossalAI from './ColossalAI.md';
  // @ts-ignore
  import DeepSpeed from './DeepSpeed.md';
  import Info from './Info.vue';
  // @ts-ignore
  import LLaMaFactory from './LLaMaFactory.md';
  // @ts-ignore
  import Megatron from './Megatron.md';
  // @ts-ignore
  import MindSpore from './MindSpore.md';

  const i18nLocal = useI18n();

  const state = reactive({
    dialog: false,
  });

  const online = (import.meta as any).env.VUE_APP_ONLINE === 'true';

  const mdMap = {
    LLAMAFACTORY: LLAMAFACTORY,
    MEGATRON: MEGATRON,
    MINDSPORE: MINDSPORE,
    DEEPSPEED: DEEPSPEED,
    COLOSSALAI: COLOSSALAI,
  };

  const obj = ref<any>({});
  const content = ref('');
  const hasMD = ref(false);
  const open = (item: JobTemplate) => {
    obj.value = deepCopy(item);
    state.dialog = true;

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

  const componentValue = computed(() => {
    const _name = obj.value.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '');
    if (_name === 'llamafactory') return LLaMaFactory;
    if (_name === 'deepspeed') return DeepSpeed;
    if (_name === 'mindspore') return MindSpore;
    if (_name === 'megatron') return Megatron;
    if (_name === 'colossalai') return ColossalAI;
    return void 0;
  });
</script>
