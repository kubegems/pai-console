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
  </v-form>
</template>

<script lang="ts" setup>
  import { reactive, ref } from 'vue';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  const state = reactive({
    valid: false,
  });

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
