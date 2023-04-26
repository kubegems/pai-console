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
