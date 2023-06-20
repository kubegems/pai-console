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
    <BaseSubTitle :title="i18nLocal.t('tip.image_conf')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <v-text-field :label="i18nLocal.t('tip.inference_image')" required />
        </v-col>
        <v-col cols="12">
          <v-text-field :label="i18nLocal.t('tip.model_mount')" required />
        </v-col>
      </v-row>
    </v-card-text>
    <BaseSubTitle :title="i18nLocal.t('tip.resource_conf')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-text-field label="CPU" required />
        </v-col>
        <v-col cols="6">
          <v-text-field :label="i18nLocal.t('tip.memory')" required />
        </v-col>
        <v-col cols="12">
          <v-switch v-model="needGpu" hide-details :label="i18nLocal.t('tip.needGpu')" />
        </v-col>
        <template v-if="needGpu">
          <v-col cols="6">
            <v-text-field label="GPU" required />
          </v-col>
          <v-col cols="6">
            <v-text-field :label="i18nLocal.t('tip.gpu_memory')" required />
          </v-col>
        </template>
      </v-row>
    </v-card-text>
  </v-form>
</template>

<script lang="ts" setup>
  import { reactive, ref } from 'vue';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  const state = reactive({
    valid: false,
  });

  const needGpu = ref(false);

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
