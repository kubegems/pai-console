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
  <v-container fluid>
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <span>{{ i18n.t('resource.tenant') }} : {{ store.getters.Tenant().TenantName }}</span>
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <template v-if="useQueueCheck()">
      <ResourceViewer />

      <Intro />
    </template>

    <BaseQueuePremission v-else />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';

  import { useQueueCheck } from '../../hooks/precheck';
  import Intro from './components/Intro.vue';
  import ResourceViewer from './components/ResourceViewer/index.vue';

  const store = useStore();
  const i18n = useGlobalI18n();
</script>
