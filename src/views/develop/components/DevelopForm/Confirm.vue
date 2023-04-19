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
  <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
    <BaseSubTitle :title="i18nLocal.t('tip.confirm')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-row>
            <v-col cols="6">
              <label>{{ i18nLocal.t('tip.name') }}</label>
              <div>nlp-ner</div>
            </v-col>
            <v-col cols="6">
              <label>{{ i18nLocal.t('tip.region') }}</label>
              <div>KugeGems-trainning M7</div>
            </v-col>
            <v-col cols="6">
              <label>{{ i18nLocal.t('tip.instance_count') }}</label>
              <div>1</div>
            </v-col>
            <v-col cols="6">
              <label>GPU</label>
              <div>
                <v-icon color="primary" small>mdi-check-circle</v-icon>
              </div>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.period')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-switch v-model="customTime" hide-details :label="i18nLocal.t('tip.custom_time')" />
        </v-col>
        <v-col v-if="!customTime" cols="9">
          <div class="text-body-1 float-left mt-1">{{ i18nLocal.t('tip.run_time') }}</div>
          <div class="float-left ml-2" :style="{ width: '600px' }">
            <VueSlider
              :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              :marks="tickLabels"
              :process-style="{ backgroundColor: '#1e88e5' }"
            />
          </div>
          <div class="kubegems__clear-float" />
        </v-col>
        <v-col v-else cols="9">
          <div class="text-body-1 float-left mt-1">{{ i18nLocal.t('tip.expired_time') }}</div>
          <div class="float-left ml-2">
            <BaseDatePicker revert />
          </div>
          <div class="kubegems__clear-float" />
        </v-col>
      </v-row>
    </v-card-text>
    <BaseSubTitle :title="i18nLocal.t('tip.cost_optz')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col>
          <v-switch :label="i18nLocal.t('tip.monitor_report')" readonly />
        </v-col>
      </v-row>
    </v-card-text>
  </v-form>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';
  import VueSlider from 'vue-slider-component/src/vue2-slider.vue';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    valid: false,
  });

  const tickLabels = {
    1: i18nLocal.t('tip.one_week'),
    2: i18nLocal.t('tip.two_weeks'),
    3: i18nLocal.t('tip.one_month'),
    4: i18nLocal.t('tip.two_months'),
    5: i18nLocal.t('tip.three_months'),
    6: i18nLocal.t('tip.half_year'),
    7: i18nLocal.t('tip.one_year'),
  };
  const customTime = ref(false);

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
