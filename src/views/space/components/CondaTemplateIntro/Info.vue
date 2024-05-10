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
  <v-card outlined :style="{ height: '700px', overflowY: 'auto' }">
    <v-card-text class="pa-7">
      <div class="d-flex justify-center my-3">
        <div class="text-center">
          <img :src="getLogoImage()" :style="{ width: '150px' }" />

          <h3 class="mt-6 text-h6 text--primary">
            {{ template ? template.name : '' }}
          </h3>
        </div>
      </div>
      <v-divider />
      <div class="py-5">
        <h5 class="text-body-1 text--primary">{{ i18nLocal.t('tip.introduction') }}</h5>
        <h6 class="text-body-1 mb-5 text--secondary mt-2">
          {{ getDesc() }}
        </h6>
        <h5 class="text-body-1 text--primary">Python{{ i18nLocal.t('tip.python_version') }}</h5>
        <h6 class="text-body-1 mb-5 text--secondary mt-2">
          {{ getVersion() }}
        </h6>
        <h5 class="text-body-1 text--primary">Requirement</h5>
        <h6 class="text-body-1 mb-5 text--secondary mt-2">
          <div v-html="getRequires()" />
        </h6>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';

  import { Template } from '../../../../api/template';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  const props = withDefaults(
    defineProps<{
      template?: Template;
    }>(),
    {
      template: void 0,
    },
  );

  const getVersion = () => {
    return props.template?.downloaders?.[0]?.config?.version;
  };

  const getRequires = () => {
    return props.template?.downloaders?.[0]?.config?.requires?.replaceAll('\n', '<br/>');
  };

  const getLogoImage = () => {
    if (props.template?.annotations?.[`pai.${KUBEGEMS_GROUP}/icon`])
      return props.template.annotations[`pai.${KUBEGEMS_GROUP}/icon`];
    switch (props.template?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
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
    switch (props.template?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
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
        return props.template?.item?.description;
    }
  };
</script>
