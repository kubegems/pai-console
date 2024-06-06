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
    <v-container fluid>
      <BaseRegionHeader />
      <v-card outlined>
        <v-card-text class="pa-0">
          <v-tabs v-model="tab" class="rounded-t pa-3" height="30">
            <v-tab v-for="item in tabItems" :key="item.tab">
              {{ item.text }}
            </v-tab>
            <v-spacer />
            <v-flex class="kubegems__full-right">
              <v-btn v-if="job.status ? job.config.paused : ''" class="primary--text" small text @click="startTuning">
                {{ i18nLocal.t('operate.start') }}
              </v-btn>
              <v-btn v-else class="primary--text" small text @click="stopTuning">
                {{ i18nLocal.t('operate.stop') }}
              </v-btn>
              <v-btn icon @click="refresh">
                <v-icon color="success" size="20px">mdi-refresh</v-icon>
              </v-btn>
              <v-menu left>
                <template #activator="{ on }">
                  <v-btn icon v-on="on">
                    <v-icon color="primary" size="20"> mdi-dots-vertical </v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-card-text class="pa-2">
                    <v-flex v-if="job.status ? job.config.paused : ''">
                      <v-btn color="primary" small text @click="updateTuning">
                        {{ i18n.t('operate.edit') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="error" small text @click="removeTuning">
                        {{ i18n.t('operate.delete') }}
                      </v-btn>
                    </v-flex>
                  </v-card-text>
                </v-card>
              </v-menu>
            </v-flex>
          </v-tabs>
        </v-card-text>
      </v-card>

      <v-row class="mt-3">
        <v-col class="pt-0" cols="2">
          <BasicInfo :instance-map="{}" :job="job" />
        </v-col>
        <v-col class="pt-0" cols="10">
          <component :is="tabItems[tab].value" :job="job" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useMeta, useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Job } from '../../api/job';
  import TrainProcessDAG from '../components/TrainProcessDAG/index.vue';
  import ResourceInfo from '../task/components/ResourceInfo/index.vue';
  import TaskMonitor from '../task/components/TaskMonitor.vue';
  import Evaluation from './components/Evaluation/index.vue';
  import OutputFile from './components/OutputFile.vue';
  import Visual from './components/Visual.vue';
  import { useI18n } from './i18n';
  import BasicInfo from '../task/components/BasicInfo.vue';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const routeParams = useParams();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();
  const meta = useMeta();

  const state = reactive({
    noprocessing: false,
  });

  const tabMap = {
    info: 0,
    process: 1,
    visual: 2,
    evaluation: 3,
    output: 4,
    monitor: 5,
  };
  const tab = ref(tabMap[query.value.tab] || 0);
  const tabItems = [
    { text: i18nLocal.t('tab.basic_info'), value: ResourceInfo, tab: 'info' },
    { text: i18nLocal.t('tab.train_process'), value: TrainProcessDAG, tab: 'process' },
    { text: i18nLocal.t('tab.visual'), value: Visual, tab: 'visual' },
    { text: i18nLocal.t('tab.evaluation'), value: Evaluation, tab: 'evaluation' },
    { text: i18nLocal.t('tab.output'), value: OutputFile, tab: 'output' },
    { text: i18nLocal.t('tab.task_monitor'), value: TaskMonitor, tab: 'monitor' },
  ];
  watch(
    () => tab.value,
    () => {
      router.push({
        params: { ...routeParams.value },
        query: {
          ...query.value,
          tab: tabItems[tab.value].tab,
          dir: void 0,
        },
      });
    },
  );

  const job = ref<Job>(new Job());
  const getJobDetail = async () => {
    job.value = await new Job({
      name: routeParams.value.name,
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getJob({ noprocessing: state.noprocessing });
  };

  onMounted(async () => {
    getJobDetail();
  });

  const refresh = () => {
    getJobDetail();
  };

  const updateTuning = (): void => {
    router.push({
      name: 'pai-llm-update',
      params: {
        ...routeParams.value,
        name: job.value?.labels?.[`pai.kubegems.io/job-template-name`] || '',
        id: job.value.name,
        kind: meta.value.type,
      },
    });
  };

  const stopTuning = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.stop_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18nLocal.t('operate.stop_c', [i18nLocal.t('tip.job')])} ${job.value.name}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        if (job.value.name.length > 0) {
          await new Job(job.value).stopJob();
          getJobDetail();
        }
      },
    });
  };

  const startTuning = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.start_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18nLocal.t('operate.start_c', [i18nLocal.t('tip.job')])} ${job.value.name}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        if (job.value.name.length > 0) {
          await new Job(job.value).startJob();
          getJobDetail();
        }
      },
    });
  };

  const removeTuning = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.job')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('tip.job')])} ${job.value.name}`,
        type: 'delete',
        name: job.value.name,
      },
      param: {},
      doFunc: async () => {
        if (job.value.name.length > 0) {
          await new Job(job.value).deleteJob();
          router.push({
            name: 'pai-tuning',
            params: {
              ...routeParams.value,
            },
          });
        }
      },
    });
  };
</script>
