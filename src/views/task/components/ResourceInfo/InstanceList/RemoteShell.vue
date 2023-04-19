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
    icon="mdi-powershell"
    :title="i18nLocal.t('tip.remote_shell')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-card class="pa-0" flat>
        <v-card-text class="px-2 pt-0 pb-2">
          <v-card>
            <v-card-text class="pa-1">
              <v-flex class="float-left">
                <v-icon color="primary" left> mdi-console </v-icon>
              </v-flex>
              <v-flex class="text-subtitle-2 primary--text">{{ i18nLocal.t('tip.webshell') }}</v-flex>
              <v-flex class="text-caption"> {{ i18nLocal.t('tip.webshell_desc') }} </v-flex>
              <div class="kubegems__clear-float" />
            </v-card-text>
          </v-card>

          <v-card>
            <v-card-text class="pa-1">
              <v-flex class="float-left">
                <v-icon color="primary" left> mdi-ssh </v-icon>
              </v-flex>
              <v-flex class="text-subtitle-2 primary--text">{{ i18nLocal.t('tip.ssh') }}</v-flex>
              <v-flex class="text-caption"> {{ i18nLocal.t('tip.ssh_desc') }} </v-flex>
              <div class="kubegems__clear-float" />
            </v-card-text>
          </v-card>
        </v-card-text>
      </v-card>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { reactive } from 'vue';

  import { useI18n } from '../../../i18n';

  const i18nLocal = useI18n();

  const state = reactive({
    dialog: false,
  });

  const reset = () => {
    return;
  };

  const open = () => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });
</script>
