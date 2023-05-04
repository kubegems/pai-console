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
  <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
    <BaseSubTitle :title="i18nLocal.t('tip.base')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.region')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="6">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.task_type')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.spec')" />
    <v-card-text class="pa-2">
      <SpecTable />
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.image_conf')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col v-for="item in imageItems" :key="item.value" cols="6">
          <v-hover #default="{ hover }">
            <v-card class="kubegems__pointer image image__pos" :elevation="hover ? 2 : 0" flat>
              <v-list-item three-line>
                <v-list-item-content>
                  <v-list-item-title class="text-body-2 kubegems__pointer">
                    <v-icon color="primary" left>{{ item.icon }}</v-icon>
                    {{ item.text }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <span class="text-body-2"> {{ i18nLocal.t(`tip.${item.value}_desc`) }} </span>
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              <template v-if="item.value === 'self'">
                <v-flex class="image__watermark-bg" />
                <v-flex class="image__watermark font-weight-medium"> {{ i18nLocal.t('tip.now_select') }} </v-flex>
              </template>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="4">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.framework')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="8">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.version')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>
    </v-card-text>
  </v-form>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { reactive, ref } from 'vue';

  import SpecTable from '../../../components/SpecTable.vue';
  import { useI18n } from '../../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const state = reactive({
    valid: false,
  });

  const imageItems = [
    { text: i18nLocal.t('tip.self_image'), value: 'self', icon: 'mdi-archive' },
    // { text: i18nLocal.t('tip.opensource_image'), value: 'opensource', icon: 'mdi-folder-open' },
  ];

  const form = ref(null);
  const validate = (): boolean => {
    return form.value.validate();
  };

  const reset = (): void => {
    form.value.resetValidation();
  };

  defineExpose({
    validate,
    reset,
  });
</script>

<style lang="scss" scoped>
  .image {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 100px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 10px;
      right: -4px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 48px;
  }
</style>
