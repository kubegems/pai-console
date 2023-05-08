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
        <v-col cols="6">
          <v-text-field v-model="obj.name" :label="i18nLocal.t('tip.name')" required :rules="objRules.name" />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12">
          <v-textarea
            v-model="obj.description"
            auto-grow
            :label="i18nLocal.t('tip.desc')"
            required
            :rules="objRules.description"
          />
        </v-col>
      </v-row>
    </v-card-text>
    <BaseSubTitle :title="i18nLocal.t('tip.base')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-autocomplete
            v-model="obj.region"
            color="primary"
            hide-selected
            :items="regionItems"
            :label="i18nLocal.t('tip.region')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="objRules.region"
            @change="regionChanged"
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
            v-model="obj.type"
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.task_type')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="objRules.type"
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
            v-model="obj.queue"
            color="primary"
            hide-selected
            :items="queueItems"
            :label="i18nLocal.t('tip.queue')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="objRules.queue"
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
            v-model="obj.priority"
            color="primary"
            hide-selected
            :items="priorityItems"
            :label="i18nLocal.t('tip.priority')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="objRules.priority"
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
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { onMounted, reactive, ref } from 'vue';

  import { Job } from '../../../../api/job';
  import { Queue } from '../../../../api/queue';
  import { Region } from '../../../../api/region';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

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

  const obj = ref<Job>(props.job);
  const objRules = {
    name: [required, (v) => (v && v.length > 3) || i18nLocal.t('ruler.lt_length', [3])],
    description: [required, (v) => (v && v.length > 6) || i18nLocal.t('ruler.lt_length', [6])],
    region: [],
    queue: [],
    type: [],
    priority: [],
  };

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

  const regionItems = ref([]);
  const getRegionItems = async (): Promise<void> => {
    const data = await new Region().getRegionList();
    regionItems.value = data.map((d) => {
      return { text: d.name, value: d.name };
    });
  };
  const regionChanged = (): void => {
    getQueueItems();
  };

  const queueItems = ref([]);
  const getQueueItems = async (): Promise<void> => {
    const data = await new Queue({
      region: obj.value.region,
    }).getQueueList({ page: 1, size: 1000 });
    queueItems.value = convertResponse2List(data).map((d) => {
      return { text: d.name, value: d.name };
    });
  };

  const priorityItems = ref([]);

  onMounted(() => {
    getRegionItems();
  });
</script>
