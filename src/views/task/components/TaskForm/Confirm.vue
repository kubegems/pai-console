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
    <BaseSubTitle :title="i18nLocal.t('tip.basic')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-row>
            <v-col class="py-1" cols="4">
              <OrderItem :content="job.name" :title="i18nLocal.t('tip.name')" />
            </v-col>
            <v-col class="py-1" cols="4">
              <OrderItem :content="job.region" :title="i18nLocal.t('tip.region')" />
            </v-col>
            <v-col class="py-1" cols="4">
              <OrderItem :content="job.type" :title="i18nLocal.t('tip.task_type')" />
            </v-col>
            <v-col class="py-1" cols="4">
              <OrderItem content="pytorch" :title="i18nLocal.t('tip.framework')" />
            </v-col>
            <v-col class="py-1" cols="4">
              <OrderItem content="p-1-l" :title="i18nLocal.t('tip.spec')" />
            </v-col>
            <v-col class="py-1" cols="4">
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

  import { Job } from '../../../../api/job';
  import OrderItem from '../../../components/OrderItem.vue';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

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
