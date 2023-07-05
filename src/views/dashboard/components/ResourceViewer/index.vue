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
  <v-row>
    <v-col cols="3">
      <ResourceCard icon="mdi-cpu-64-bit" title="CPU" :total="totalResource.cpu" type="cpu" :used="usedResource.cpu" />
    </v-col>
    <v-col cols="3">
      <ResourceCard
        icon="mdi-nas"
        :title="i18n.t('resource.memory').toString()"
        :total="totalResource.memory"
        type="memory"
        :used="usedResource.memory"
      />
    </v-col>
    <v-col cols="3">
      <ResourceCard
        icon="mdi-expansion-card"
        title="GPU"
        :total="totalResource.gpu"
        type="gpu"
        :used="usedResource.gpu"
      />
    </v-col>
    <v-col cols="3">
      <ResourceCard
        icon="mdi-file-tree"
        :title="i18nLocal.t('tip.job').toString()"
        :total="totalResource.job"
        type="job"
        :used="usedResource.job"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { onMounted, ref } from 'vue';

  import { Tenant } from '../../../../api/tenant';
  import { useI18n } from '../../i18n';
  import ResourceCard from './ResourceCard.vue';

  const store = useStore();
  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const usedResource = ref<{ cpu: string; memory: string; gpu: string; job: string }>({
    cpu: '0',
    memory: '0',
    gpu: '0',
    job: '0',
  });
  const totalResource = ref<{ cpu: number; memory: number; gpu: number; job: number }>({
    cpu: 0,
    memory: 0,
    gpu: 0,
    job: 0,
  });
  const getResource = async (): Promise<void> => {
    const resource = await new Tenant({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getResource();

    usedResource.value = {
      cpu: sizeOfCpu(resource?.cpu?.used).toString() || '0',
      memory: sizeOfStorage(resource?.memory?.used).toString() || '0',
      gpu: resource?.['nvidia.com/gpu']?.used || '0',
      job: resource?.job?.used || '0',
    };

    totalResource.value = {
      cpu: sizeOfCpu(resource?.cpu?.total || 0),
      memory: sizeOfStorage(resource?.memory?.total || 0),
      gpu: parseInt(resource?.['nvidia.com/gpu']?.total) || 0,
      job: parseInt(resource?.job?.total) || 0,
    };
  };

  onMounted(() => {
    getResource();
  });
</script>
