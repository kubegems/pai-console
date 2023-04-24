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
    <BaseSubTitle :title="i18nLocal.t('tip.basic')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-row>
            <v-col class="py-1" cols="6">
              <OrderItem content="nlp-ner" :title="i18nLocal.t('tip.name')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="KugeGems-trainning M7" :title="i18nLocal.t('tip.region')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="单机多卡" :title="i18nLocal.t('tip.task_type')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="pytorch" :title="i18nLocal.t('tip.framework')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="p-1-l" :title="i18nLocal.t('tip.spec')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="1" :title="i18nLocal.t('tip.instance_count')" />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>
    <BaseSubTitle :title="i18nLocal.t('tip.power_info')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-row>
            <v-col class="py-1" cols="6">
              <OrderItem content="nlp-ner" :title="i18nLocal.t('tip.name')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="KugeGems-trainning M7" :title="i18nLocal.t('tip.region')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="单机多卡" :title="i18nLocal.t('tip.task_type')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="pytorch" :title="i18nLocal.t('tip.framework')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="p-1-l" :title="i18nLocal.t('tip.spec')" />
            </v-col>
            <v-col class="py-1" cols="6">
              <OrderItem content="1" :title="i18nLocal.t('tip.instance_count')" />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>
    <BaseSubTitle :title="i18nLocal.t('tip.period')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="4">
          <v-switch v-model="customTime" hide-details :label="i18nLocal.t('tip.custom_time')" />
        </v-col>
        <v-col v-if="!customTime" cols="9">
          <div class="text-body-1 mb-2">{{ i18nLocal.t('tip.run_time') }}</div>
          <v-btn-toggle color="primary" dense>
            <v-btn v-for="(item, index) in tickLabels" :key="index" class="px-5" depressed>
              {{ item }}
            </v-btn>
          </v-btn-toggle>
        </v-col>
        <v-col v-else cols="9">
          <div class="text-body-1 mb-2">{{ i18nLocal.t('tip.expired_time') }}</div>
          <BaseDatePicker :pl="0" revert />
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
  import { reactive, ref } from 'vue';

  import OrderItem from '../../../components/OrderItem.vue';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  const state = reactive({
    valid: false,
  });

  const tickLabels = [
    i18nLocal.t('tip.one_week'),
    i18nLocal.t('tip.two_weeks'),
    i18nLocal.t('tip.one_month'),
    i18nLocal.t('tip.two_months'),
    i18nLocal.t('tip.three_months'),
    i18nLocal.t('tip.half_year'),
    i18nLocal.t('tip.one_year'),
  ];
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
