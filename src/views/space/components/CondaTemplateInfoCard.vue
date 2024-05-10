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
  <v-card :class="`${color} ${!admin ? 'mx-2' : ''}`" outlined>
    <div class="px-8 py-2">
      <div class="d-flex justify-space-between">
        <div class="d-flex py-0 align-center">
          <div>
            <h3 class="text-h6 mb-2">
              {{ item.name }}
              <span v-if="item.instance" class="grey pa-2 text-body-2 success--text font-weight-medium">
                {{ i18nLocal.t('tip.geted') }}
              </span>
            </h3>
            <div class="text--secondary" :style="{ height: '62px' }">{{ getDesc() }}</div>
            <div class="mt-2">
              <v-btn class="px-0" color="primary" small text @click.stop="openIntro">
                <BaseIcon class="mr-1" height="20px" icon="tabler:info-square-rounded" width="20px" />
                {{ i18nLocal.t('tip.introduction') }}
              </v-btn>
              <template v-if="admin">
                <v-btn class="px-0 ml-4" color="primary" small text @click.stop="editCondaTemplate">
                  <BaseIcon class="mr-1" height="20px" icon="tabler:pencil" width="20px" />
                  {{ i18n.t('operate.edit') }}
                </v-btn>
                <v-btn class="px-0 ml-4" color="error" small text @click.stop="deleteCondaTemplate">
                  <BaseIcon class="mr-1" color="error" height="20px" icon="tabler:trash" width="20px" />
                  {{ i18n.t('operate.delete') }}
                </v-btn>
              </template>
            </div>
          </div>
        </div>
        <div class="d-none py-0 d-lg-block">
          <div class="mt-2 ml-2">
            <img height="120px" :src="getLogoImage()" />
          </div>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';

  import { Template } from '../../../api/template';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      item?: Template;
      color?: string;
      admin?: boolean;
    }>(),
    {
      item: void 0,
      color: '',
      admin: false,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const emit = defineEmits(['openIntro', 'edit', 'delete']);

  const openIntro = () => {
    emit('openIntro', props.item);
  };

  const editCondaTemplate = () => {
    emit('edit', props.item);
  };

  const deleteCondaTemplate = () => {
    emit('delete', props.item);
  };

  const getLogoImage = () => {
    if (props.item?.annotations?.[`pai.${KUBEGEMS_GROUP}/icon`])
      return props.item.annotations[`pai.${KUBEGEMS_GROUP}/icon`];
    switch (props.item?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
      case 'llamafactory':
        return '/icon/common/llama-factory.png';
      case 'modelscope':
        return '/icon/common/modelscope.png';
      case 'colossalai':
        return '/icon/common/colossal-ai.png';
      case 'transformers':
        return '/icon/common/transformers.png';
      case 'paddlepaddle':
        return '/icon/common/paddlepaddle.png';
      case 'stablediffusion':
        return '/icon/common/stable-diffusion.png';
      case 'tensorFlow':
        return '/icon/common/tensorFlow.png';
      case 'pytorch':
        return '/icon/common/pytorch.png';
      default:
        return '/icon/common/conda.png';
    }
  };

  const getDesc = () => {
    switch (props.item?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
      case 'llamafactory':
        return i18nLocal.t('tip.llmfactory');
      case 'modelscope':
        return i18nLocal.t('tip.modelscope');
      case 'colossalai':
        return i18nLocal.t('tip.colossalai');
      case 'transformers':
        return i18nLocal.t('tip.transformers');
      case 'paddlepaddle':
        return i18nLocal.t('tip.paddlepaddle');
      case 'stablediffusion':
        return i18nLocal.t('tip.stable_diffusion');
      case 'tensorFlow':
        return i18nLocal.t('tip.tensorflow');
      case 'pytorch':
        return i18nLocal.t('tip.pytorch');
      default:
        return props.item?.description || '';
    }
  };
</script>
