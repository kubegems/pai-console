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
  <v-simple-table class="mx-2 pa-2 pb-3">
    <template #default>
      <thead>
        <tr>
          <th class="text-left">{{ i18nLocal.t('table.instance_id') }}</th>
          <th class="text-left"> {{ i18nLocal.t('table.instance_spec') }} </th>
          <th class="text-left"> {{ i18nLocal.t('table.instance_status') }} </th>
          <th class="text-left">{{ i18nLocal.t('table.instance_ip') }}</th>
          <th class="text-left"> {{ i18nLocal.t('table.host_ip') }} </th>
          <th class="text-left" />
        </tr>
      </thead>
      <tbody />
    </template>
  </v-simple-table>
</template>

<script lang="ts" setup>
  import { useI18n } from '../../../i18n';

  const i18nLocal = useI18n();
</script>
