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
            <th class="text-left">{{ i18nLocal.t('table.visual_name') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.visual_log') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.visual_status') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.visual_url') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.update_at') }}</th>
            <th width="50px" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in visualConfigItems" :key="index">
            <td>{{ item.name }} </td>
            <td>{{ item.tensorboard.logdir }} </td>
            <td>
              <BaseStatus
                v-if="item.status.reason === 'ready'"
                :bg-color="POD_STATUS_COLOR['Running']"
                :status="item.status.reason || 'Unknown'"
              />
              <VisualStatusTip v-else :visual="item">
                <template #trigger>
                  <BaseStatus
                    :bg-color="POD_STATUS_COLOR['Pending']"
                    flashing
                    :status="item.status.reason || 'Unknown'"
                  />
                </template>
              </VisualStatusTip>
            </td>
            <td>
              {{ item.status.host }}
              <v-btn color="primary" icon small @click="toBoard(item)">
                <v-icon small>mdi-open-in-new</v-icon>
              </v-btn>
            </td>
            <td>{{ moment(item.updatedAt, 'YYYY-MM-DDTHH:mm:ssZ').format('lll') }}</td>
            <td>
              <v-flex :id="`r-visual${index}`" />
              <v-menu :attach="`#r-visual${index}`" left top>
                <template #activator="{ on }">
                  <v-btn icon>
                    <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-card-text class="pa-2">
                    <v-flex>
                      <v-btn color="primary" small text @click="updateVisualConfig(item)">
                        {{ i18n.t('operate.edit') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="error" small text @click="removeVisualConfig(item)">
                        {{ i18n.t('operate.delete') }}
                      </v-btn>
                    </v-flex>
                  </v-card-text>
                </v-card>
              </v-menu>
            </td>
          </tr>
        </tbody>
      </template>
    </v-simple-table>

    <VisualConfigForm ref="visualForm" @refresh="getVisualConfigList" />
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import moment from 'moment';
  import { computed, ref, watch } from 'vue';

  import { Job } from '../../../../api/job';
  import { VisualConfig } from '../../../../api/visualconfig';
  import VisualConfigForm from '../../../components/TrainProcessDAG/VisualConfig.vue';
  import { useI18n } from '../../i18n';
  import VisualStatusTip from './VisualStatusTip.vue';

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

  const height = computed(() => {
    return (window.innerHeight - 264) / store.state.Scale;
  });

  const visualConfigItems = ref<VisualConfig[]>([]);
  const getVisualConfigList = async () => {
    const data = await new VisualConfig({
      name: props.job.name,
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getVisualConfig();
    if (data) visualConfigItems.value = [data];
  };

  const toBoard = (item: VisualConfig) => {
    window.open(item.status.host);
  };

  const visualForm = ref(null);
  const updateVisualConfig = (item: VisualConfig) => {
    visualForm.value.init(item);
    visualForm.value.open();
  };

  const removeVisualConfig = (item: VisualConfig) => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.visual_instance')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('tip.visual_instance')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new VisualConfig({
            ...param.item,
            tenant: store.getters.Tenant().TenantName,
            region: store.getters.Region().RegionName,
          }).deleteVisualConfig();
          getVisualConfigList();
        }
      },
    });
  };

  watch(
    () => props.job,
    (newValue) => {
      if (newValue) {
        getVisualConfigList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>
