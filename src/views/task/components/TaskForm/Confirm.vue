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
    <BaseSubTitle :title="i18nLocal.t('tip.power_info')" />
    <v-card-text class="pa-2">
      <v-flex class="grey lighten-4 rounded">
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-subtitle
              v-for="(item, index) in job.config.roles"
              :key="index"
              class="text-body-1 py-0 text-start"
            >
              <v-row class="py-2">
                <v-col cols="4">
                  <div class="text-body-2">
                    {{ i18nLocal.t('tip.name') }}:
                    {{ item.name }}
                  </div>
                </v-col>
                <v-col cols="4">
                  <div class="text-body-2">
                    {{ i18nLocal.t('tip.instance_count') }}:
                    {{ item.replicas }}
                  </div>
                </v-col>
                <v-col cols="4">
                  <div class="text-body-2">
                    {{ i18nLocal.t('tip.flops') }}:
                    {{ instanceMap[item.name] ? instanceMap[item.name].config.flops : '' }}
                  </div>
                </v-col>
                <v-col cols="4">
                  <div class="text-body-2">
                    CPU:
                    {{ getSkuInfo(instanceMap[item.name], 'cpu').name }}
                    {{ getSkuInfo(instanceMap[item.name], 'cpu').resourceQuantity }} {{ i18nLocal.t('tip.core') }}
                  </div>
                </v-col>
                <v-col cols="4">
                  <div class="text-body-2">
                    GPU:
                    {{ getSkuInfo(instanceMap[item.name], 'gpu').name }}
                    {{ getSkuInfo(instanceMap[item.name], 'gpu').resourceQuantity }} {{ i18nLocal.t('tip.core') }}
                  </div>
                </v-col>
                <v-col cols="12">
                  <div class="text-body-2">
                    {{ i18nLocal.t('tip.command') }}:
                    {{ item.command.join(' ') }}
                  </div>
                </v-col>
              </v-row>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-flex>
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
  import { ComputedRef, computed, onMounted, reactive, ref } from 'vue';

  import { Instance, SkuResource } from '../../../../api/instance';
  import { Job } from '../../../../api/job';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  const props = withDefaults(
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
  const instanceItems = ref([]);
  const getInstanceList = async () => {
    const data = await new Instance({ region: props.job.region }).getInstanceInfoList();
    instanceItems.value = data;
  };

  const instanceMap: ComputedRef<{ [key: string]: Instance }> = computed(() => {
    const insMap = {};
    props.job.config.roles.forEach((r) => {
      const ins = instanceItems.value.find((item) => {
        return item.name === r.sku;
      });
      if (ins) {
        insMap[r.name] = ins;
      }
    });
    return insMap;
  });

  const getSkuInfo = (item: Instance, type: string): SkuResource => {
    const resource = item?.resources?.find((r) => {
      return r.resourceName.indexOf(type) > -1;
    });
    return new SkuResource(resource);
  };

  onMounted(() => {
    getInstanceList();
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
