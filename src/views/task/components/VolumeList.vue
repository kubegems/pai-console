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
  <v-card :max-height="height" :style="{ overflowY: 'auto' }">
    <v-simple-table class="mx-2 pa-2 pb-3">
      <template #default>
        <thead>
          <tr>
            <th class="text-left">{{ i18nLocal.t('table.volume_name') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.volume_kind') }}</th>
            <th class="text-left"> {{ i18nLocal.t('table.target_path') }} </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in volumeMountItems" :key="index">
            <td>
              <span v-if="multi">{{ item.showName }} </span>
              <span v-else>{{ item.name }} </span>
            </td>
            <td>{{ i18nLocal.t(`tip.${item.kind}`) }} ({{ item.kind }})</td>
            <td>{{ item.targetPath }}</td>
          </tr>
        </tbody>
      </template>
    </v-simple-table>
  </v-card>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { ComputedRef, computed, ref, watch } from 'vue';

  import { Job, MountSet } from '../../../api/job';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();
  const volumeMountItems = ref<MountSet[]>([]);

  const height = computed(() => {
    return (window.innerHeight - 264) / store.state.Scale;
  });

  const multi: ComputedRef<boolean> = computed(() => {
    return props.job?.config?.roles?.length > 1;
  });

  watch(
    () => props.job,
    (newValue) => {
      if (newValue) {
        newValue.config.roles.forEach((role) => {
          role.volumeMountSets?.forEach((mount) => {
            if (
              !volumeMountItems.value.some((v) => {
                return v.name === mount.name && v.kind === mount.kind && v.targetPath === mount.targetPath;
              })
            ) {
              volumeMountItems.value.push({ ...mount, showName: `${mount.name} (${role.name})` });
            }
          });
        });
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>
