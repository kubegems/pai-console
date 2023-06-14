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
  <v-hover #default="{ hover }">
    <v-card class="mx-auto pa-3" :elevation="hover ? 5 : 0" flat height="100%">
      <div class="text-h6 primary--text">
        <div class="float-left">
          {{ item.name }}
        </div>
        <div class="kubegems__clear-float" />
      </div>
      <div class="mb-2 text-caption">
        {{ moment(item.updatedAt || item.lastModified).format('YYYY-MM-DD HH:mm:ss') }} By
        {{ item.creator }}
      </div>

      <v-divider />
      <v-list-item class="px-0 mt-2">
        <v-list-item-avatar class="primary--text" size="57" tile>
          <BaseLogo default-logo="pai" :icon-name="getIcon(item)" :width="50" />
        </v-list-item-avatar>
        <v-list-item-content class="card__content">
          {{ item.description }}
        </v-list-item-content>
      </v-list-item>

      <v-card-actions class="px-0">
        <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd">
          <v-icon color="orange" small>mdi-chart-donut</v-icon>
          Size: {{ item.status.size || 0 }}
          <span class="mx-2" />
        </v-list-item-subtitle>
        <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd">
          <v-icon color="orange" small>mdi-bucket</v-icon>
          Objects: {{ item.status.count || 0 }}
          <span class="mx-2" />
        </v-list-item-subtitle>

        <v-spacer />
        <v-spacer />
        <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc text-end">
          <v-btn color="primary" small text @click="viewSet(item)">
            {{ i18nLocal.t('operate.view') }}
          </v-btn>
        </v-list-item-subtitle>
      </v-card-actions>
    </v-card>
  </v-hover>
</template>

<script lang="ts" setup>
  import { PAI_DATASET_CATALOG_KEY, PAI_MODALSET_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import moment from 'moment';

  import { SetBase } from '../../api/base';
  import { useI18n } from './i18n';

  const props = withDefaults(
    defineProps<{
      item?: any | SetBase;
      kind?: string;
    }>(),
    {
      item: () => {
        return {};
      },
      kind: void 0,
    },
  );

  const i18nLocal = useI18n();

  const getIcon = (item: any): string => {
    if (item.tenant === 'huggingface') {
      return 'huggingface';
    } else {
      if (props.kind === 'modelset') {
        return item?.labels[PAI_MODALSET_CATALOG_KEY] || 'modelgeneric';
      } else {
        return item?.labels[PAI_DATASET_CATALOG_KEY] || 'mdi:database';
      }
    }
  };

  const emit = defineEmits(['viewSet']);
  const viewSet = (item: any) => {
    emit('viewSet', item);
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__title {
      word-break: break-word;
      white-space: break-spaces;
      font-weight: bold;
      min-height: 38px;
      max-height: 57px;
    }

    &__scroll {
      &__loading {
        position: relative;
        height: 70px;
      }
    }

    &__desc {
      line-height: 24px;

      &__wd {
        min-width: 180px;
      }
    }

    &__content {
      max-height: 72px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }
</style>
