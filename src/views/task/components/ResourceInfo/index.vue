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
    <v-card>
      <v-sheet class="pa-2">
        <BaseListItemForDetail :title="i18nLocal.t('tip.cpu')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.cpu_core')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.cpu_memory')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.gpu')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.gpu_memory')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.power')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.dataset')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.mount_path')">
          <template #content />
        </BaseListItemForDetail>
        <BaseListItemForDetail :title="i18nLocal.t('tip.expired')">
          <template #content />
        </BaseListItemForDetail>
      </v-sheet>
    </v-card>

    <v-card class="mt-3" flat>
      <BaseSubTitle class="pt-2" :divider="false" :title="i18nLocal.t('resource.instance')" />
      <InstanceList />
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useI18n } from '../../i18n';
  import InstanceList from './InstanceList/index.vue';

  const i18nLocal = useI18n();
</script>
