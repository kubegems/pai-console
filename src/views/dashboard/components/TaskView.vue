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
  <v-card class="mt-1">
    <BaseSubTitle class="pt-2" :divider="false" :title="i18nLocal.t('tip.my_task')" />
    <v-flex class="px-2">
      <v-expansion-panels accordion focusable>
        <v-expansion-panel>
          <v-expansion-panel-header />
          <v-expansion-panel-content />
        </v-expansion-panel>
      </v-expansion-panels>
    </v-flex>
  </v-card>
</template>

<script lang="ts" setup>
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
</script>
