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
          <th class="text-left">{{ i18nLocal.t('table.role_name') }}</th>
          <th class="text-left" width="400px">{{ i18nLocal.t('table.image') }}</th>
          <th class="text-left"> {{ i18nLocal.t('table.replicas') }} </th>
          <th class="text-left"> {{ i18nLocal.t('tip.spec') }} </th>
          <th class="text-left"> {{ i18nLocal.t('table.cpu') }} </th>
          <th class="text-left"> {{ i18nLocal.t('table.memory') }} </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in job ? job.config.roles : []" :key="index">
          <td>{{ item.name }}</td>
          <td>{{ item.image }}</td>
          <td>{{ item.replicas }}</td>
          <td>
            <SkuInfo :instance="item.skuDetails">
              <template #trigger>
                <BaseCollapseChips :chips="getShowSpec(item)" force-show icon="mdi-cpu-64-bit" single-line />
              </template>
            </SkuInfo>
          </td>
          <td>
            <BaseCollapseChips
              :chips="roleSkuMap[item.name] ? roleSkuMap[item.name].cpu || {} : {}"
              icon="mdi-cpu-64-bit"
              single-line
            />
          </td>
          <td>
            {{
              roleSkuMap[item.name] && roleSkuMap[item.name].memory ? roleSkuMap[item.name].memory.memory || '-' : '-'
            }}
          </td>
        </tr>
      </tbody>
    </template>
  </v-simple-table>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';

  import { Job, Role } from '../../../../api/job';
  import { useI18n } from '../../i18n';
  import { gpuFilterCondition } from '@kubegems/libs/utils/gpu';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import SkuInfo from '../../../develop/components/SkuInfo.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const getResources = (role: Role, type: string): { [key: string]: string } => {
    const match = new RegExp('.*-S(\\d+)\\..*').exec(role.sku);
    const sku = role.skuDetails?.resources?.find((res) => {
      if (type === 'gpu') return gpuFilterCondition(res);
      return res.resourceName.indexOf(type) > -1;
    });
    return sku
      ? {
          [sku.name]:
            sku.resourceName === 'volcano.sh/vgpu-memory'
              ? (parseInt(match?.[1] || '0') / 100).toFixed(1)
              : sku.resourceQuantity,
        }
      : undefined;
  };

  const roleSkuMap = computed(() => {
    const map = {};
    props.job?.config.roles.forEach((role) => {
      map[role.name] = {
        cpu: getResources(role, 'cpu'),
        memory: getResources(role, 'memory'),
        gpu: getResources(role, 'gpu'),
      };
    });
    return map;
  });

  const getShowSpec = (item: Role): { [key: string]: string } => {
    const match = new RegExp('.*-S(\\d+)\\..*').exec(item.sku);
    const sku = item.skuDetails;
    if (sku) {
      const gpu = sku.resources?.find((r) => gpuFilterCondition(r));
      const cpu = sku.resources?.find((r) => r.resourceName.indexOf('cpu') > -1);
      const memory = sku.resources?.find((r) => r.resourceName.indexOf('memory') > -1);
      return gpu
        ? {
            '': `GPU: ${
              gpu?.resourceName === 'volcano.sh/vgpu-memory'
                ? (parseInt(match?.[1] || '0') / 100).toFixed(1)
                : gpu?.resourceQuantity || '-'
            }, CPU: ${cpu?.resourceQuantity || '-'}, ${i18n.t('resource.memory')}: ${memory?.resourceQuantity || '-'}`,
          }
        : {
            '': `CPU: ${cpu?.resourceQuantity || '-'}, ${i18n.t('resource.memory')}: ${
              memory?.resourceQuantity || '-'
            }`,
          };
    }
    return {};
  };
</script>
