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
    <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.tuning_params')])" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col>
          <BaseACEEditor
            v-model="content"
            :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
            :height="`${550}px`"
            lang="json"
            :options="{
              tabSize: 2,
              fontSize: 12,
              printMarginColumn: 100,
              showPrintMargin: false,
              wrap: true,
              readOnly: false,
            }"
            @change="updateSchema"
            @keydown.stop
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-form>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref, watch } from 'vue';

  import { JobTemplate } from '../../../../api/jobtemplate';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      job?: JobTemplate;
      edit?: boolean;
    }>(),
    {
      job: void 0,
      edit: false,
    },
  );

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const content = ref('');
  const obj = ref<JobTemplate>(props.job);

  const state = reactive({
    valid: false,
  });

  const emit = defineEmits(['updateSchema']);
  const updateSchema = () => {
    try {
      const _schema = JSON.parse(content.value);
      obj.value.config.schema = _schema;
      emit('updateSchema', _schema);
    } catch (e) {
      console.log(e);
    }
  };

  watch(
    () => props.job,
    (newValue) => {
      if (props.edit && newValue.name) {
        obj.value = newValue;
        content.value = JSON.stringify(obj.value.config.schema, null, 2);
        emit('updateSchema', obj.value.config.schema);
      }
    },
    { deep: true, immediate: true },
  );

  const form = ref<any>(void 0);
  const validate = (): boolean => {
    try {
      JSON.parse(content.value);
      return true;
    } catch (e) {
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.schema_error'),
        color: 'error',
      });
      return false;
    }
  };

  const reset = (): void => {
    form.value.resetValidation();
  };

  defineExpose({
    validate,
    reset,
  });
</script>
