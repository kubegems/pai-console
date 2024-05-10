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
                <v-btn class="px-0 ml-4" color="primary" small text @click.stop="editTuningImage">
                  <BaseIcon class="mr-1" height="20px" icon="tabler:pencil" width="20px" />
                  {{ i18n.t('operate.edit') }}
                </v-btn>
                <v-btn class="px-0 ml-4" color="error" small text @click.stop="deleteTuningImage">
                  <BaseIcon class="mr-1" color="error" height="20px" icon="tabler:trash" width="20px" />
                  {{ i18n.t('operate.delete') }}
                </v-btn>
              </template>
              <template v-else>
                <v-btn class="px-0 ml-4" color="primary" small text @click.stop="createTuningImage">
                  <BaseIcon class="mr-1" height="20px" icon="tabler:square-rounded-plus" width="20px" />
                  {{ i18n.t('operate.create') }}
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

  import { JobTemplate } from '../../../api/jobtemplate';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      item?: JobTemplate;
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

  const emit = defineEmits(['openIntro', 'editTuningImage', 'deleteTuningImage', 'createTuningImage']);

  const openIntro = () => {
    emit('openIntro', props.item);
  };

  const editTuningImage = () => {
    emit('editTuningImage', props.item);
  };

  const deleteTuningImage = () => {
    emit('deleteTuningImage', props.item);
  };

  const createTuningImage = () => {
    emit('createTuningImage', props.item);
  };

  const getLogoImage = () => {
    if (props.item?.annotations?.[`pai.${KUBEGEMS_GROUP}/icon`])
      return props.item.annotations[`pai.${KUBEGEMS_GROUP}/icon`];
    switch (props.item?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
      case 'llamafactory':
        return '/icon/common/llama-factory.png';
      case 'megatron':
        return '/icon/common/megatron.png';
      case 'deepspeed':
        return '/icon/common/deepspeed.png';
      case 'mindspore':
        return '/icon/common/mindspore.png';
      case 'colossalai':
        return '/icon/common/colossal-ai.png';
      default:
        return '/icon/common/conda.png';
    }
  };

  const getDesc = () => {
    switch (props.item?.name?.toLocaleLowerCase()?.replaceAll('-', '')?.replaceAll('_', '')) {
      case 'llamafactory':
        return i18nLocal.t('tip.llmfactory');
      case 'megatron':
        return i18nLocal.t('tip.megatron');
      case 'deepspeed':
        return i18nLocal.t('tip.deepspeed');
      case 'mindspore':
        return i18nLocal.t('tip.mindspore');
      case 'colossalai':
        return i18nLocal.t('tip.colossalai');
      default:
        return props.item?.description || '';
    }
  };
</script>
