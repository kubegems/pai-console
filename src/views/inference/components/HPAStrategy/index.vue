<!--
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
    <div v-if="hpa">
      <v-card outlined>
        <v-card-title class="text-body-1 pa-2 px-4">
          {{ hpa ? hpa.metadata.name : '' }}

          <v-spacer />
          <div class="mr-4 text--secondary">
            {{ i18nLocal.t('tip.original_replicas') }}: {{ hpa ? hpa.status.originalReplicaCount : '' }}
          </div>
          <div class="mr-4 text--secondary">
            {{ i18nLocal.t('tip.replicas_range') }}: {{ hpa ? hpa.spec.minReplicaCount : '' }} ~
            {{ hpa ? hpa.spec.maxReplicaCount : '' }}
          </div>
          <v-btn class="ma-2" color="warning" small text @click="updateHPAStrategy">
            {{ i18n.t('operate.update') }}
          </v-btn>
          <v-btn class="ma-2" color="error" small text @click="removeHPAStrategy">
            {{ i18n.t('operate.delete') }}
          </v-btn>
        </v-card-title>
      </v-card>
      <v-row class="mt-0">
        <v-col cols="4">
          <TriggerCard
            icon="cpu.png"
            :job="job"
            :name="i18n.t('resource.cpu').toString()"
            type="cpu"
            :v="hpa ? hpa.spec.triggers[0].metadata.value : '-'"
          />
        </v-col>
        <v-col cols="4">
          <TriggerCard
            color="warning"
            icon="memory.png"
            :job="job"
            :name="i18n.t('resource.memory').toString()"
            type="memory"
            :v="hpa ? hpa.spec.triggers[1].metadata.value : '-'"
          />
        </v-col>
        <v-col cols="4">
          <TriggerCard
            color="error"
            icon="gpu.png"
            :job="job"
            :name="i18n.t('resource.gpu').toString()"
            type="gpu"
            :v="hpa ? hpa.spec.triggers[2].metadata.threshold : '-'"
          />
        </v-col>
      </v-row>

      <v-card class="mt-3" outlined>
        <BaseSubTitle class="pt-2" :divider="false" :title="$t('tip.condition')" />
        <v-simple-table class="mx-2 pa-2 pb-3">
          <template #default>
            <thead>
              <tr>
                <th class="text-left">Reason</th>
                <th class="text-left">{{ i18nLocal.t('tip.status') }}</th>
                <th class="text-left">{{ i18n.t('resource.type') }}</th>
                <th class="text-left">Message</th>
                <th class="text-left">{{ i18nLocal.t('tip.last_at') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in hpa && hpa.status && hpa.status.conditions ? hpa.status.conditions : []"
                :key="index"
              >
                <td>{{ item.reason || '-' }}</td>
                <td>
                  <span v-if="item.status === 'True'">
                    <v-icon class="mt-1" size="20">mdi-check-circle</v-icon>
                  </span>
                  <span v-else>
                    <v-icon color="error" class="mt-1" size="20">mdi-close-circle</v-icon>
                  </span>
                </td>
                <td>{{ item.type }}</td>
                <td>{{ item.message }}</td>
                <td>{{ moment(item.lastUpdateTime).format('lll') }}</td>
              </tr>
            </tbody>
          </template>
        </v-simple-table>
      </v-card>
    </div>

    <v-hover v-else #default="{ hover }">
      <v-card
        :class="{
          'kubegems__full-height': true,
          kubegems__pointer: true,
          'mt-3': Boolean(hpa),
          'mb-3': true,
        }"
        :elevation="hover ? 5 : -1"
        min-height="40"
        outlined
        @click="addHPAStrategy"
      >
        <v-card-text class="pa-0 kubegems__full-height">
          <v-list-item class="kubegems__full-height" three-line>
            <v-list-item-content>
              <div block class="text-h6 primary--text d-flex justify-center">
                {{ i18nLocal.t('operate.add_hpa') }}
              </div>
            </v-list-item-content>
          </v-list-item>
        </v-card-text>
      </v-card>
    </v-hover>

    <StrategyForm ref="strategy" :hpa="hpa" :job="job" @refresh="getStrategy" />
  </div>
</template>

<script lang="ts" setup>
  import { HPA } from '@kubegems/api/typed/kedahpa';
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import { sleep } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { ref, watch } from 'vue';

  import { Job } from '../../../../api/job';
  import { useI18n } from '../../i18n';
  import StrategyForm from './StrategyForm.vue';
  import TriggerCard from './TriggerCard.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const strategy = ref<any>(void 0);
  const addHPAStrategy = () => {
    strategy.value.open();
  };

  const hpa = ref<HPA>(void 0);

  const getStrategy = async () => {
    const data = await new HPA({ metadata: { namespace: SERVICE_PAI } }).getHPAList(
      store.getters.Region().ClusterName,
      { page: 1, size: 10 },
    );
    const _data = convertResponse2List<HPA>(data);
    hpa.value = _data?.find((d) => d.metadata.name === `${props.job.tenant}-${props.job.name}`) || void 0;
  };

  watch(
    () => props.job,
    (newVal) => {
      if (newVal && newVal.name) {
        getStrategy();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const updateHPAStrategy = () => {
    strategy.value.open(true);
  };

  const removeHPAStrategy = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.hpa')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.hpa')])} ${hpa.value.metadata.name}`,
        type: 'delete',
        name: hpa.value.metadata.name,
      },
      param: {},
      doFunc: async () => {
        if (hpa.value.metadata.name.length > 0) {
          await new HPA(hpa.value).deleteHPA(store.getters.Region().ClusterName);
          await sleep(500);
          getStrategy();
        }
      },
    });
  };
</script>
