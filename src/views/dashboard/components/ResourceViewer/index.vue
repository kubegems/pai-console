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
        :total="totalJobs"
        type="job"
        :used="`${runningJobs}`"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import { Node } from '@kubegems/api/typed/node';
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { onMounted, ref } from 'vue';

  import { Job } from '../../../../api/job';
  import { Queue } from '../../../../api/queue';
  import { useI18n } from '../../i18n';
  import ResourceCard from './ResourceCard.vue';

  const store = useStore();
  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const usedResource = ref<{ cpu: string; memory: string; gpu: string }>({ cpu: '0', memory: '0', gpu: '0' });
  const totalResource = ref<{ cpu: number; memory: number; gpu: number }>({ cpu: 0, memory: 0, gpu: 0 });
  const getResource = async (): Promise<void> => {
    const queueData = await new Queue({ region: store.getters.Region().RegionName }).getQueueList();
    let tenantWeight = 0;
    let totalWeight = 0;
    queueData.forEach((d) => {
      if (d.name === store.getters.Tenant().TenantName) {
        usedResource.value = {
          cpu: d.status.allocated?.cpu || '0',
          memory: d.status.allocated?.memory || '0',
          gpu: d.status.allocated?.['nvidia.com/gpu'] || '0',
        };
        tenantWeight = d.weight;
      }
      totalWeight += d.weight;
    });

    const _totalResource = { cpu: 0, memory: 0, gpu: 0 };
    const nodeData = await new Node().getNodeList(store.getters.Region().ClusterName, { page: 1, size: 1000 });
    convertResponse2Pagination(nodeData).items.forEach((n) => {
      if (n.metadata.labels?.['pai.kubegems.io/node-role'] === 'compute') {
        _totalResource.cpu += sizeOfCpu(n.status.capacity.cpu);
        _totalResource.memory += sizeOfStorage(n.status.capacity.memory);
        _totalResource.gpu += parseInt(n.status.capacity?.['nvidia.com/gpu'] || '0');
      }
    });

    const precent = tenantWeight / totalWeight;
    totalResource.value = {
      cpu: _totalResource.cpu * precent,
      memory: _totalResource.memory * precent,
      gpu: _totalResource.gpu * precent,
    };
  };

  const totalJobs = ref<number>(0);
  const runningJobs = ref<number>(0);
  const getJobs = async (): Promise<void> => {
    const allData = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobList({ page: 1, size: 1 });
    totalJobs.value = convertResponse2Pagination(allData).total;
    const runningData = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobList({
      page: 1,
      size: 1,
      phase: 'Running',
    });
    runningJobs.value = convertResponse2Pagination(runningData).total;
  };

  onMounted(() => {
    getResource();
    getJobs();
  });
</script>
