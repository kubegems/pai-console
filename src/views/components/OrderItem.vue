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
  <div>
    <label class="font-weight-medium text-caption primary--text">{{ title }}</label>
    <div class="text-button pl-2">
      <slot v-if="custom" />
      <template v-else> {{ content }}</template>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import VueI18n from 'vue-i18n';

  withDefaults(
    defineProps<{
      title?: string | VueI18n.TranslateResult;
      content?: string | VueI18n.TranslateResult;
      custom?: boolean;
    }>(),
    {
      title: '',
      content: '',
      custom: false,
    },
  );
</script>

<style lang="scss" scoped>
  .v-application .text-button {
    line-height: 2rem;
  }
</style>
