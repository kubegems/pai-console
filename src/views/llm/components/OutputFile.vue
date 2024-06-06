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
  <FileManager :set="set" />
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue';

  import { Job } from '../../../api/job';
  import { Output } from '../../../api/output';
  import FileManager from '../../components/SetDetail/FileManager/index.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const set = ref<any>(void 0);
  watch(
    () => props.job,
    async (newVal) => {
      if (newVal && newVal.name) {
        const mount = newVal?.config?.roles?.[0]?.volumeMountSets.find((d) => {
          return d.kind === 'output';
        });

        if (mount) {
          const data = await new Output({
            tenant: newVal.tenant,
            region: newVal.region,
            name: mount.name,
          }).getOutput({ noprocessing: true });
          set.value = data;
        }
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>
