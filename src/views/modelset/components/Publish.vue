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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-publish"
    :title="i18nLocal.t('operate.publish_c', [i18nLocal.t('resource.model')])"
    :width="600"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.model_registry')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col v-for="item in datesetItems" :key="item.value" cols="6">
              <v-hover #default="{ hover }">
                <v-card class="kubegems__pointer publish publish__pos" :elevation="hover ? 2 : 0" flat>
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
                  <template v-if="item.value === 'modelx'">
                    <v-flex class="publish__watermark-bg" />
                    <v-flex class="publish__watermark font-weight-medium"> {{ i18nLocal.t('tip.now_select') }} </v-flex>
                  </template>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>
        </v-card-text>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.model_version')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-text-field :label="i18nLocal.t('tip.version')" required />
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const datesetItems = [
    { text: 'ModelX', value: 'modelx', icon: 'mdi-alpha-x-box' },
    { text: i18nLocal.t('tip.other'), value: 'other', icon: 'mdi-archive' },
  ];

  const reset = () => {
    return;
  };

  const open = (): void => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });

  const form = ref(null);
  const confirm = () => {
    return;
  };
</script>

<style lang="scss" scoped>
  .publish {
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
</style>
