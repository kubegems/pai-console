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
  <div>
    <v-card
      v-if="job.labels && (job.labels['llm-job-type'] === 'tuning' || job.labels['llm-job-type'] === 'inference')"
      class="mt-0"
      outlined
    >
      <BaseListItemForDetail :title="i18nLocal.t('tip.param_preview')" />
      <div class="mx-4 mb-4 pa-4 text-body-2 rounded" :style="{ position: 'relative', minHeight: '60px' }">
        <v-btn v-clipboard:copy="command" v-clipboard:success="copyed" class="param_btn" color="grey" icon small>
          <v-icon size="20">mdi-content-copy</v-icon>
        </v-btn>
        <div :style="{ maxWidth: '80vw' }" v-html="commandHtml" />
      </div>
    </v-card>

    <v-card>
      <BaseSubTitle
        class="pt-2"
        :class="{
          'mt-3':
            job.labels && (job.labels['llm-job-type'] === 'tuning' || job.labels['llm-job-type'] === 'inference')
              ? true
              : false,
        }"
        :divider="false"
        :title="i18nLocal.t('tip.job_role')"
      />
      <JobRoleList :job="job" />
    </v-card>

    <v-card class="mt-3" flat>
      <BaseSubTitle class="pt-2" :divider="false" :title="i18nLocal.t('resource.instance')" />
      <InstanceList :job="job" :type="type" />
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { getGpuType } from '@kubegems/libs/utils/gpu';
  import { computed } from 'vue';

  import { Job } from '../../../../api/job';
  import { useI18n } from '../../i18n';
  import InstanceList from './InstanceList/index.vue';
  import JobRoleList from './JobRoleList.vue';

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
  const store = useStore();

  const copyed = (): Promise<void> => {
    store.commit('SET_SNACKBAR', {
      text: i18n.t('tip.copyed'),
      color: 'success',
    });
  };

  const command = computed(() => {
    const [role] = props.job?.config?.roles || [];
    if (role) return role.args?.[2] || '';
    return '';
  });

  const commandHtml = computed(() => {
    const [role] = props.job?.config?.roles || [];
    if (role?.args) return role?.args?.[2]?.replaceAll('\\', '<br />&nbsp;&nbsp;&nbsp;&nbsp;') || '';
    return '';
  });

  const type = computed(() => {
    return getGpuType(props.job);
  });
</script>

<style lang="scss" scoped>
  .param_btn {
    position: absolute;
    right: 12px;
  }
</style>
