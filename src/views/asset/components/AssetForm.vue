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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-expansion-card"
    :title="i18n.t('operate.add_c', [i18nLocal.t('resource.spec')])"
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.instance_info')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-radio-group>
                <v-radio :label="i18nLocal.t('tip.single')" value="radio-1" />
                <v-radio :label="i18nLocal.t('tip.single_more')" value="radio-2" />
                <v-radio :label="i18nLocal.t('tip.multi')" value="radio-2" />
              </v-radio-group>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.gpu_type')"
                :no-data-text="i18n.t('data.no_data')"
              >
                <template #selection="{ item, disabled }">
                  <v-chip color="primary" :disabled="disabled" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.gpu_core')"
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
                :label="i18nLocal.t('tip.cpu_type')"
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
                :label="i18nLocal.t('tip.cpu_core')"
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
          <v-row>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('form.image')" required />
            </v-col>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('form.image')" required />
            </v-col>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('form.image')" required />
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

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const taskItems = [];

  const obj = ref();
  const objRules = {};

  const open = (): void => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });

  const form = ref(null);
  const confirm = async (): Promise<void> => {
    return;
  };

  const reset = (): void => {
    form.value.resetValidation();
  };
</script>
