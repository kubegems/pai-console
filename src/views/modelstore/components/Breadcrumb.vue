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
  <v-flex class="mb-3">
    <v-row class="ma-0 pa-0">
      <v-col class="pa-0" cols="1" sm="12">
        <v-card class="custom-shaodow pa-0" flat height="64">
          <v-card-text class="breadcrumb__flex">
            <div class="text-subtitle-2 kubegems__text font-weight-medium breadcrumb__font">
              <img height="32" :src="state.imgSrc" />
            </div>
            <v-icon v-if="state.tip !== undefined" class="breadcrumb__bg mr-1" right small> mdi-help-rhombus </v-icon>
            <div
              v-if="state.tip !== undefined"
              class="text-overline breadcrumb__bg breadcrumb__tip font-weight-regular"
            >
              {{ state.tip }}
            </div>
            <slot name="extend" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-flex>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import { reactive, watch } from 'vue';

  import { AIRegistry } from '../../../api/model';
  import config from '../../../config.json';
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const query = useQuery();

  const state = reactive({
    imgSrc: '',
    tip: '',
  });

  const emit = defineEmits(['updateModelCount', 'setOnline']);
  const getRegistry = async (): Promise<void> => {
    const data = await new AIRegistry({ name: query.value.registry }).getRegistry({
      noprocessing: true,
      count: true,
    });
    emit('updateModelCount', data.modelsCount || 0);
    emit('setOnline', data.online);
  };

  watch(
    () => query.value.registry,
    async (newValue) => {
      switch (newValue) {
        case 'huggingface':
          state.imgSrc = '/icon/hugging-face.svg';
          state.tip = i18nLocal.t('tip.huggingface').toString();
          break;
        case 'cloudminds':
        case 'CloudMinds':
        case 'cloudminds-modelx':
          state.imgSrc = '/icon/cloudminds-logo.svg';
          state.tip = i18nLocal.t('tip.cloudminds').toString();
          break;
        default:
          state.imgSrc = config.layout.LOGO_PRIMARY;
          state.tip = i18nLocal.t('tip.kubegems').toString();
          break;
      }
      getRegistry();
    },
    { immediate: true, deep: true },
  );
</script>

<style lang="scss" scoped>
  .breadcrumb {
    &__flex {
      display: flex;
    }

    &__font {
      line-height: 1rem !important;

      @media (max-width: 1000px) {
        min-width: 75px;
      }
    }

    &__bg {
      color: rgba(0, 0, 0, 0.6);
      text-transform: capitalize !important;
    }

    &__tip {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      @media (max-width: 1000px) {
        width: 600px;
      }
    }

    &__status {
      line-height: 32px;
    }
  }
</style>
