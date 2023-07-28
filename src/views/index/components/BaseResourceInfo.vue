<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
-->
<template>
  <v-card flat>
    <v-card-title class="text-h6 primary--text">
      <div>
        <img v-if="item" height="40" :src="getRegistryMeta(item).imgSrc" />
      </div>
    </v-card-title>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('table.name') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">
          {{ item ? item.name : '' }}
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.address') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">
          {{ item ? getRegistryMeta(item).address : '' }}
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.model_count') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">
          {{ query.modelCount || 0 }}
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.update_at') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">
          {{ item ? moment(item.updationTime).format('lll') : '' }}
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
  </v-card>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import config from '@kubegems/libs/constants/global';
  import moment from 'moment';
  import VueI18n from 'vue-i18n';

  import { AIRegistry } from '../../../api/model';
  import { useI18n } from '../i18n';

  withDefaults(
    defineProps<{
      item?: AIRegistry;
    }>(),
    {
      item: undefined,
    },
  );

  const i18nLocal = useI18n();
  const query = useQuery();

  const getRegistryMeta = (item): { imgSrc: string; tip: VueI18n.TranslateResult; address: string } => {
    switch (item.name) {
      case 'huggingface':
        return {
          imgSrc: '/icon/hugging-face.svg',
          tip: i18nLocal.t('tip.huggingface'),
          address: 'https://huggingface.co/',
        };
      case 'openmmlab':
        return {
          imgSrc: '/icon/openmmlab.svg',
          tip: i18nLocal.t('tip.openmmlab'),
          address: 'https://openmmlab.com/',
        };
      case 'CloudMinds':
      case 'cloudminds':
      case 'cloudminds-modelx':
        return {
          imgSrc: '/icon/cloudminds-logo.svg',
          tip: i18nLocal.t('tip.cloudminds'),
          address: 'https://www.cloudminds.com/zh/',
        };
      default:
        return {
          imgSrc: config.layout.LOGO_PRIMARY,
          tip: i18nLocal.t('tip.kubegems'),
          address: '',
        };
    }
  };
</script>
