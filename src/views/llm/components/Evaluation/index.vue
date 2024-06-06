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
  <div class="evaluation__div" :style="{ height: `calc(100vh - ${130 * store.state.Scale}px)` }">
    <Chat
      ref="chat"
      :job="evaluationJob"
      :llm-job="job"
      @create="createEvaluationJob"
      @reload="startEvaluationJob"
      @stop="stopEvaluationJob"
    />
  </div>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { onUnmounted, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job } from '../../../../api/job';
  import { JobByTemplate } from '../../../../api/jobtemplate';
  import { useI18n } from '../../i18n';
  import Chat from './Chat.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const i18nLocal = useI18n();
  const query = useQuery();
  const store = useStore();

  const kindMap = {
    tuning: 'training',
    inference: 'inference',
  };

  const evaluationJob = ref<Job>();
  const getEvaluationJob = async () => {
    const data = await new JobByTemplate({
      tenant: props.job?.tenant,
      region: props.job?.region,
      name: props.job?.name,
      kind: kindMap[query.value.kind] || 'training',
    }).getEvaluationJob({ noprocessing: true });
    evaluationJob.value = data;
  };

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  watch(
    () => props.job,
    (newValue) => {
      if (newValue && newValue.name) {
        if (_cancel) _cancel();
        const { cancel } = useRequest(getEvaluationJob, {
          pollingInterval: 1000 * 30,
        });
        _cancel = cancel;
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
  onUnmounted(() => {
    if (_cancel) _cancel();
  });

  const createEvaluationJob = () => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('tip.loading_model'),
      content: {
        text: i18nLocal.t('tip.loading_model'),
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        await new JobByTemplate({
          tenant: props.job?.tenant,
          region: props.job?.region,
          name: props.job?.name,
          kind: kindMap[query.value.kind] || 'training',
        }).startEvaluationJob();
        getEvaluationJob();
      },
    });
  };

  const startEvaluationJob = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('tip.reload_model'),
      content: {
        text: `${i18nLocal.t('tip.reload_model')}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        await new Job(evaluationJob.value).startJob();
        getEvaluationJob();
      },
    });
  };

  const chat = ref<any>(void 0);
  const stopEvaluationJob = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('tip.stop_model'),
      content: {
        text: `${i18nLocal.t('tip.stop_model')}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        await new Job(evaluationJob.value).deleteJob();
        chat.value?.clearHistory();
        getEvaluationJob();
      },
    });
  };
</script>

<style lang="scss" scoped>
  .evaluation {
    &__div {
      width: 100%;
      border: none;
    }
  }
</style>
