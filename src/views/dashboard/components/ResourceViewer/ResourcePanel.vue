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
  <BasePanel
    v-model="state.panel"
    icon="mdi-format-list-text"
    :title="titleMap[state.type]"
    :width="`50%`"
    @dispose="dispose"
  >
    <template #header>
      <span class="ml-3 text-subtitle-2 white--text" />
    </template>
    <template #content>
      <v-card flat :max-height="height" :style="{ overflow: 'auto' }">
        <div v-if="state.type !== 'job'" class="ma-4 text-body-1">
          <div class="mb-2">{{ i18nLocal.t('tip.tenant_resource') }}: {{ used }}</div>
          <div>{{ i18nLocal.t('tip.tenant_max_resource') }}: {{ total }}</div>
        </div>
        <v-simple-table class="mx-2 pa-2 pb-3">
          <template #default>
            <thead>
              <tr>
                <th class="text-left">{{ i18nLocal.t('table.job') }}</th>
                <th class="text-left">{{ i18nLocal.t('table.desc') }}</th>
                <th class="text-left">{{ i18nLocal.t('table.type') }}</th>
                <th class="text-left">{{ i18nLocal.t('table.request') }}</th>
                <th class="text-left"> {{ i18nLocal.t('table.limit') }} </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in jobItems" :key="index">
                <td>
                  <div class="float-left mr-1">
                    <BaseStatus :bg-color="POD_STATUS_COLOR[item.phase]" />
                  </div>
                  <div class="float-left">
                    {{ item.name }}
                  </div>
                </td>
                <td>{{ item.description }}</td>
                <td>{{ typeMap[item.labels['pai.kubegems.io/job-kind']] || '-' }}</td>
                <td>{{ item.requests[resourceKeyMap[state.type]] || '-' }}</td>
                <td>{{ item.limits[resourceKeyMap[state.type]] || '-' }}</td>
              </tr>
            </tbody>
          </template>
        </v-simple-table>
      </v-card>
    </template>
  </BasePanel>
</template>

<script lang="ts" setup>
  import { convertResponse2Pagination } from '@kubegems/api/utils';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { ComputedRef, computed, reactive, ref } from 'vue';

  import { Job, JobResource } from '../../../../api/job';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    panel: false,
    type: '',
    used: '',
    total: 0,
  });

  const height: ComputedRef<number> = computed(() => {
    return (window.innerHeight - 64) / store.state.Scale - 1;
  });

  const used = computed(() => {
    if (state.type === 'cpu') {
      return sizeOfCpu(state.used).toFixed(1) + 'core';
    }
    if (state.type === 'memory') {
      return sizeOfStorage(state.used).toFixed(1) + 'Gi';
    }
    if (state.type === 'gpu') {
      return state.used;
    }
    return state.used;
  });

  const total = computed(() => {
    if (state.type === 'cpu') {
      return state.total.toFixed(1) + 'core';
    }
    if (state.type === 'memory') {
      return state.total.toFixed(1) + 'Gi';
    }
    if (state.type === 'gpu') {
      return state.total.toFixed(1);
    }
    return state.total;
  });

  const titleMap = {
    cpu: i18nLocal.t('tip.cpu'),
    memory: i18nLocal.t('tip.memory'),
    gpu: i18nLocal.t('tip.gpu'),
    job: i18nLocal.t('tip.job'),
  };

  const typeMap = {
    training: i18nLocal.t('tip.training'),
    modeling: i18nLocal.t('tip.modeling'),
    inference: i18nLocal.t('tip.inference'),
  };

  const open = (): void => {
    state.panel = true;
  };
  const init = (type: string, used: string, total: number): void => {
    state.type = type;
    state.used = used;
    state.total = total;
    getJobList();
  };
  defineExpose({
    open,
    init,
  });

  const resourceKeyMap = {
    cpu: 'cpu',
    memory: 'memory',
    gpu: 'nvidia.com/gpu',
  };
  const jobItems = ref<JobResource[]>([]);
  const getJobList = async (): Promise<void> => {
    const data = await new Job({
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJobResourceList({ page: 1, size: 1000 });
    jobItems.value = convertResponse2Pagination(data).items.filter((item) => {
      return item.phase === 'Running';
    });
  };

  const dispose = () => {
    state.panel = false;
    jobItems.value = [];
  };
</script>
