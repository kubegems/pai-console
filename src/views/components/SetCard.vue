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
      <v-menu v-if="applyFor === 'management'" left>
        <template #activator="{ on }">
          <v-btn class="float-right" icon>
            <v-icon color="primary" small v-on="on"> mdi-cog </v-icon>
          </v-btn>
        </template>
        <v-card>
          <v-card-text class="pa-2">
            <v-flex>
              <v-btn color="primary" small text @click="editSet(item)">
                {{ i18n.t('operate.edit') }}
              </v-btn>
            </v-flex>
            <v-flex>
              <v-btn color="error" small text @click="removeSet(item)">
                {{ i18n.t('operate.delete') }}
              </v-btn>
            </v-flex>
          </v-card-text>
        </v-card>
      </v-menu>
      <div class="text-h6 primary--text">
        <v-menu
          v-if="item.name.length > 30"
          bottom
          :close-delay="200"
          max-width="350"
          min-width="80"
          open-on-hover
          right
        >
          <template #activator="{ on }">
            <div class="float-left card__name" v-on="on">
              {{ item.name }}
            </div>
          </template>
          <v-card>
            <v-card-text class="pa-3 text-body-2"> {{ item.name }} </v-card-text>
          </v-card>
        </v-menu>
        <div v-else class="float-left card__name">
          {{ item.name }}
        </div>

        <div class="kubegems__clear-float" />
      </div>
      <div class="text-caption">
        <div class="float-left mr-1">
          <JobStatusTip :downloader="getDownloader(item)">
            <template #trigger>
              <BaseStatus
                :bg-color="getColor(getStatus(item))"
                :flashing="['unknown', 'completed'].indexOf(getStatus(item)) === -1"
              />
            </template>
          </JobStatusTip>
        </div>
        <div class="float-left">
          {{ moment(item.updatedAt || item.lastModified).format('YYYY-MM-DD HH:mm:ss') }} By
          {{ item.creator }}
        </div>
        <div class="kubegems__clear-float" />
      </div>
      <div class="mb-2 text-caption">
        From <strong>{{ item.source }}</strong>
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

        <template v-if="applyFor === 'panel'">
          <v-spacer />
          <v-spacer />
          <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc text-end">
            <v-btn color="primary" small text @click="viewSet(item)">
              {{ i18nLocal.t('operate.view') }}
            </v-btn>
          </v-list-item-subtitle>
        </template>
      </v-card-actions>
    </v-card>
  </v-hover>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { PAI_DATASET_CATALOG_KEY, PAI_MODALSET_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import moment from 'moment';

  import { Downloader, SetBase } from '../../api/base';
  import { useI18n } from './i18n';
  import JobStatusTip from './JobStatusTip.vue';

  const props = withDefaults(
    defineProps<{
      item?: any | SetBase;
      kind?: string;
      applyFor?: string;
    }>(),
    {
      item: () => {
        return {};
      },
      kind: void 0,
      applyFor: 'panel',
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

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

  const emit = defineEmits(['viewSet', 'editSet', 'removeSet']);
  const viewSet = (item: any): void => {
    emit('viewSet', item);
  };

  const editSet = (item: any): void => {
    emit('editSet', item);
  };

  const removeSet = (item: any): void => {
    emit('removeSet', item);
  };

  const getStatus = (item: SetBase): string => {
    //completed
    const [download] = item.downloaders;
    if (download) {
      return download.message;
    }
    return 'unknown';
  };

  const getColor = (status: string): string => {
    switch (status) {
      case 'unknown':
        return 'var(--grey-color)';
      case 'completed':
        return 'var(--success-color)';
      default:
        return 'var(--warning-color)';
    }
  };

  const getDownloader = (item: SetBase): Downloader => {
    const [download] = item.downloaders;
    return download || void 0;
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__name {
      white-space: nowrap;
      overflow: auto;
      word-break: break-word;
      text-overflow: ellipsis;
      width: 90%;
    }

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
        min-width: 165px;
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
