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
    <BaseRegionHeader />
    <BaseBreadcrumb />

    <v-row>
      <v-col cols="2">
        <ResourceCard icon="mdi-cpu-64-bit" :subtitle="`${resource.cpu} core`" title="总CPU" />
      </v-col>
      <v-col cols="2">
        <ResourceCard icon="mdi-nas" :subtitle="`${resource.memory.toFixed(1)} Gi`" title="总内存" />
      </v-col>
      <v-col cols="2">
        <ResourceCard icon="mdi-expansion-card" :subtitle="`${resource.gpu}`" title="总GPU" />
      </v-col>
    </v-row>

    <TableForm :resource="resource" />
  </v-container>
</template>

<script lang="ts" setup>
  import { Node } from '@kubegems/api/typed/node';
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useStore } from '@kubegems/extension/store';
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { onMounted, ref } from 'vue';

  import ResourceCard from './components/ResourceCard.vue';
  import TableForm from './components/TableForm.vue';

  const store = useStore();
  const resource = ref<{ cpu: number; memory: number; gpu: number }>({
    cpu: 0,
    memory: 0,
    gpu: 0,
  });

  const getResource = async (): Promise<void> => {
    const data = await new Node().getNodeList(store.getters.Region().ClusterName, { page: 1, size: 1000 });
    convertResponse2Pagination(data).items.forEach((n) => {
      if (
        n.metadata.labels?.[`node-role.kubernetes.io/master`] !== '' &&
        n.metadata.labels?.[`kubernetes.io/role`] !== 'master'
      ) {
        resource.value.cpu += sizeOfCpu(n.status.capacity.cpu);
        resource.value.memory += sizeOfStorage(n.status.capacity.memory);
        resource.value.gpu += parseInt(n.status.capacity?.['nvidia.com/gpu'] || '0');
      }
    });
  };

  onMounted(() => {
    getResource();
  });
</script>
