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
    <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('resource.tuning_image')])" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-autocomplete
            v-model.trim="obj.name"
            color="primary"
            :items="tuningImageItems"
            :label="i18nLocal.t('resource.tuning_image')"
            :no-data-text="i18n.t('data.no_data')"
            :readonly="edit"
            :rules="objRules.name"
            :search-input.sync="tuningImageText"
            @change="tuningImageChanged"
            @keydown.enter="createTuningImage"
          >
            <template #selection="{ item }">
              {{ item.text }}
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12">
          <v-textarea
            v-model.trim="obj.description"
            auto-grow
            :label="i18nLocal.t('tip.tuning_desc')"
            required
            :rules="objRules.description"
          />
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model.trim="obj.config.image"
            :label="i18nLocal.t('tip.image_address')"
            required
            :rules="objRules.image"
          />
        </v-col>

        <v-col cols="4">
          <v-switch v-model="state.enable_tensor" hide-details :label="i18nLocal.t('tip.enable_tensorborad')" />
        </v-col>
        <v-col v-if="state.enable_tensor" cols="12">
          <v-text-field
            v-model.trim="obj.annotations[`pai.${KUBEGEMS_GROUP}/job-tensorboard-logdir`]"
            :label="i18nLocal.t('tip.tensorboard_dir')"
            required
            :rules="objRules.tensorboard"
          />
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle class="mt-3" :title="i18n.t('form.definition', [i18nLocal.t('tip.tuning_matadata')])" />
    <v-row class="mt-3 mx-0">
      <v-col cols="6">
        <v-text-field
          v-model.trim="obj.annotations[`pai.${KUBEGEMS_GROUP}/icon`]"
          :label="i18nLocal.t('tip.tuning_icon')"
          required
        />
      </v-col>
      <v-col cols="12">
        <v-text-field
          v-model.trim="obj.annotations[`pai.${KUBEGEMS_GROUP}/description-markdown-url`]"
          :label="i18nLocal.t('tip.tuning_md_url')"
          required
        />
      </v-col>
      <v-col cols="12">
        <div class="text-body-1">{{ i18nLocal.t('tip.tuning_md') }}</div>
        <quill-editor
          v-model="obj.annotations[`pai.${KUBEGEMS_GROUP}/description-markdown`]"
          :options="{
            placeholder: '',
            theme: 'snow',
          }"
        />
      </v-col>
    </v-row>
  </v-form>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';
  import { reactive, ref, watch } from 'vue';
  import { quillEditor } from 'vue-quill-editor';

  import { JobTemplate } from '../../../../api/jobtemplate';
  import { useI18n } from '../../i18n';

  import 'quill/dist/quill.core.css';
  import 'quill/dist/quill.snow.css';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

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

  watch(
    () => props.job,
    (newValue) => {
      if (props.edit && newValue.name) {
        obj.value = newValue;
        if (
          obj.value.name &&
          !tuningImageItems.value.some((f) => {
            return f.value === obj.value.name;
          })
        ) {
          tuningImageItems.value.push({ text: obj.value.name, value: obj.value.name, image: obj.value.image });
        }
        if (obj.value.annotations?.[`pai.${KUBEGEMS_GROUP}/job-tensorboard-logdir`]) {
          state.enable_tensor = true;
        }
      }
    },
    { deep: true },
  );

  const state = reactive({
    valid: false,
    enable_tensor: false,
  });

  const obj = ref<JobTemplate>(props.job);

  const tuningImageItems = ref([
    { text: 'LLaMA-Factory', value: 'LLaMA-Factory', image: '' },
    { text: 'Megatron', value: 'Megatron', image: '' },
    { text: 'MindSpore', value: 'MindSpore', image: '' },
    { text: 'DeepSpeed', value: 'DeepSpeed', image: '' },
    { text: 'ColossalAI', value: 'ColossalAI', image: '' },
  ]);
  const tuningImageChanged = () => {
    if (!props.edit) obj.value.image = tuningImageItems.value.find((t) => t.value === obj.value.name)?.image || '';
  };
  const tuningImageText = ref('');
  const createTuningImage = () => {
    if (tuningImageItems.value.find((f) => f.value === tuningImageText.value.trim())) return;
    tuningImageItems.value.push({ text: tuningImageText.value.trim(), value: tuningImageText.value.trim(), image: '' });
    obj.value.name = tuningImageText.value.trim();
    tuningImageText.value = '';
  };

  const objRules = {
    name: [required],
    description: [],
    image: [
      required,
      (v) =>
        !v ||
        !!new RegExp('^[-_a-zA-Z0-9\\.]+(:\\d{2,5})?[-\\._a-zA-Z0-9/]+:?[-_a-zA-Z0-9\\.]+$').test(v) ||
        i18nLocal.t('ruler.image_address'),
    ],
    tensorboard: [required],
  };

  const form = ref<any>(void 0);
  const validate = (): boolean => {
    return form.value.validate();
  };

  const reset = (): void => {
    form.value.resetValidation();
    obj.value = new JobTemplate();
    state.enable_tensor = false;
  };

  defineExpose({
    validate,
    reset,
  });
</script>
