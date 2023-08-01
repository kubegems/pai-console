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
  <v-card class="mt-3">
    <v-data-table
      class="mx-4 pb-4"
      disable-sort
      :headers="headers"
      hide-default-footer
      :items="pagination.items"
      :items-per-page="pagination.size"
      :no-data-text="i18n.t('data.no_data')"
      :page.sync="pagination.page"
    >
      <template #top>
        <v-card-title class="px-0 mb-0 pb-0">
          <div class="text-body-2 mr-2">{{ i18nLocal.t('tip.weight_type') }}</div>
          <v-autocomplete
            v-model="weightType"
            class="mr-2"
            color="primary"
            dense
            flat
            hide-details
            hide-selected
            :items="weightTypeItems"
            :label="i18nLocal.t('tip.weight_type')"
            :no-data-text="i18n.t('data.no_data')"
            solo
            @change="weightTypeChanged"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
          <template v-if="weightType === 'custom'">
            <div class="text-body-2 mr-2">{{ i18nLocal.t('tip.weight') }}</div>
            <v-text-field
              v-model="defaultWeight"
              class="mr-2"
              dense
              flat
              hide-details
              :label="i18nLocal.t('tip.weight')"
              required
              solo
              type="number"
            />
          </template>
          <v-btn
            v-if="weightType !== 'custom'"
            class="mr-2"
            color="primary"
            depressed
            small
            @click="autoGenerateWeight"
          >
            {{ i18nLocal.t('operate.auto_generate') }}
          </v-btn>
          <v-btn color="primary" depressed small @click="saveWeight">
            {{ i18nLocal.t('operate.save_weight') }}
          </v-btn>
          <template v-if="weightType !== 'custom'">
            <div class="text-body-2 mx-2">{{ i18nLocal.t('tip.now_weight') }}</div>
            <div :class="{ 'text-body-1': true, 'mr-2': true, 'error--text': !equalWeight }">
              <template v-if="equalWeight"> {{ nowWeight }}</template>
              <template v-else> {{ nowWeight }} ≠ {{ parseInt(resource[weightType].toString()) }}</template>
            </div>
          </template>
          <v-spacer />
          <v-spacer />
          <v-spacer />
          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" text @click="addQueue">
                    <v-icon left>mdi-plus-box</v-icon>
                    {{ i18n.t('operate.create_c', [i18n.t('resource.queue')]) }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-card-title>
      </template>
      <template #item.reclaimable="{ item }">
        <span>
          <v-switch v-model="item.reclaimable" hide-details @change="reclaimableChanged(item)" />
        </span>
      </template>
      <template #item.weight="{ item }">
        <template v-if="!item.edit">
          {{ item.weight }}
          <v-btn color="orange" icon small @click="updateWeight(item)">
            <v-icon small> mdi-pencil </v-icon>
          </v-btn>
        </template>
        <v-form v-else class="pb-1" @submit.prevent>
          <v-text-field v-model="item._weight" dense hide-details required type="number">
            <template #append>
              <v-btn color="success" icon small @click.stop="confirmWeight(item)">
                <v-icon small> mdi-check </v-icon>
              </v-btn>
              <v-btn color="error" icon small @click.stop="closeWeight(item)">
                <v-icon small> mdi-close </v-icon>
              </v-btn>
            </template>
          </v-text-field>
        </v-form>
      </template>
      <template #item.capability="{ item }">
        {{ getCapability(item) }}
        <v-btn color="orange" icon small @click="updateCapability(item)">
          <v-icon small> mdi-pencil </v-icon>
        </v-btn>
      </template>
      <template #item.predictResource="{ item }">
        <BaseCollapseChips :chips="getPredictResource(item) || []" icon="mdi-label-variant" single-line />
      </template>
      <template #item.action="{ item, index }">
        <v-flex :id="`r-queue${index}`" />
        <v-menu :attach="`#r-queue${index}`" left>
          <template #activator="{ on }">
            <v-btn icon>
              <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
            </v-btn>
          </template>
          <v-card>
            <v-card-text class="pa-2">
              <v-flex>
                <v-btn color="error" small text @click="removeQueue(item)">
                  {{ i18n.t('operate.delete') }}
                </v-btn>
              </v-flex>
            </v-card-text>
          </v-card>
        </v-menu>
      </template>
      <template #item.type="{ item }">
        {{ typeMap[item.name] || i18nLocal.t('tip.training') }}
      </template>
    </v-data-table>

    <CapabilityForm ref="capability" :resource="resource" @refresh="getQueueList" />
    <QueueForm ref="queue" :region="region" @refresh="getQueueList" />
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { sleep } from '@kubegems/libs/utils/helpers';
  import _ from 'lodash';
  import { computed, reactive, ref, watch } from 'vue';

  import { Queue } from '../../../api/queue';
  import { Region } from '../../../api/region';
  import { usePreCheck } from '../../../hooks/precheck';
  import { useI18n } from '../i18n';
  import CapabilityForm from './CapabilityForm.vue';
  import QueueForm from './QueueForm.vue';

  const props = withDefaults(
    defineProps<{
      resource?: { cpu: number; memory: number; gpu: number };
      region?: Region;
    }>(),
    {
      resource: void 0,
      region: void 0,
    },
  );

  const i18n = useGlobalI18n();
  const store = useStore();
  const i18nLocal = useI18n();

  const typeMap = {
    im: i18nLocal.t('tip.im'),
    inference: i18nLocal.t('tip.inference'),
  };

  const headers = [
    { text: i18nLocal.t('table.name'), value: 'name', align: 'start' },
    { text: i18nLocal.t('table.type'), value: 'type', align: 'start' },
    { text: i18nLocal.t('table.weight'), value: 'weight', align: 'start', width: '200px' },
    { text: i18nLocal.t('table.predict_resource'), value: 'predictResource', align: 'start' },
    { text: i18nLocal.t('table.capability'), value: 'capability', align: 'start' },
    { text: i18nLocal.t('table.reclaimable'), value: 'reclaimable', align: 'start' },
    { text: '', value: 'action', align: 'center', width: 20 },
  ];

  let defaultWeight = ref(0);
  let pagination: Pagination<Queue> = reactive<Pagination<Queue>>({
    page: 1,
    size: 1000,
    pageCount: 0,
    items: [],
    search: '',
  });

  const nowWeight = computed(() => {
    return _.sum(
      pagination.items.map((item) => {
        return parseInt(item.weight.toString());
      }),
    );
  });
  const equalWeight = computed(() => {
    return nowWeight.value === parseInt(props.resource?.[weightType.value].toString());
  });

  const getQueueList = async (): Promise<void> => {
    const data = await new Queue({ region: props.region.name }).getQueueList();
    defaultWeight.value = 0;
    pagination.items = data.map((d) => {
      defaultWeight.value += d.weight;
      return new Queue({
        ...d,
        _weight: d.weight,
        edit: false,
      });
    });
    await sleep(800);
    if (defaultWeight.value === props.resource.cpu) {
      weightType.value = 'cpu';
    } else if (defaultWeight.value === parseInt(props.resource.memory.toString())) {
      weightType.value = 'memory';
    } else if (defaultWeight.value === props.resource.gpu) {
      weightType.value = 'gpu';
    }
  };

  watch(
    () => props.region,
    (newValue) => {
      if (newValue) {
        if (!usePreCheck()) return;
        defaultWeight.value = 0;
        getQueueList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const weightType = ref('custom');
  const weightTypeItems = [
    { text: i18nLocal.t('tip.by_cpu'), value: 'cpu' },
    { text: i18nLocal.t('tip.by_gpu'), value: 'gpu' },
    { text: i18nLocal.t('tip.by_memory'), value: 'memory' },
    { text: i18nLocal.t('tip.by_custom'), value: 'custom' },
  ];
  const weightTypeChanged = () => {
    if (weightType.value === 'custom') {
      defaultWeight.value = 0;
      pagination.items.forEach((item) => {
        defaultWeight.value += item.weight;
      });
    } else {
      if (weightType.value === 'cpu') {
        defaultWeight.value = props.resource.cpu;
      } else if (weightType.value === 'gpu') {
        defaultWeight.value = props.resource.gpu;
      } else if (weightType.value === 'memory') {
        defaultWeight.value = parseInt(props.resource.memory.toString());
      }
    }
  };
  const updateWeight = (item: Queue) => {
    item._weight = item.weight;
    item.edit = true;
  };
  const confirmWeight = (item: Queue): void => {
    if (!new RegExp('^[1-9]\\d*|0$', 'g').test(item._weight)) {
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.weight_positive'),
        color: 'warning',
      });
      return;
    }
    item.weight = item._weight;
    item.edit = false;
  };
  const closeWeight = (item: Queue): void => {
    item._weight = '';
    item.edit = false;
  };
  const saveWeight = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.save_weight'),
      content: {
        text: `${i18nLocal.t('operate.save_weight')}`,
        type: 'confirm',
      },
      param: {},
      doFunc: async () => {
        const totalWeight = _.sum(
          pagination.items.map((item) => {
            return parseInt(item.weight.toString());
          }),
        );
        if (totalWeight.toString() !== defaultWeight.value.toString()) {
          store.commit('SET_SNACKBAR', {
            text: i18nLocal.t('tip.weight_not_equal'),
            color: 'warning',
          });
          return;
        }
        pagination.items.forEach(async (item) => {
          item.weight = parseInt(item.weight.toString());
          if (!item.request) item.request = {};
          item.request['cpu'] = Math.round((item.weight / defaultWeight.value) * props.resource.cpu).toString();
          item.request['memory'] = `${Math.round((item.weight / defaultWeight.value) * props.resource.memory)}Gi`;
          item.request['nvidia.com/gpu'] = Math.round(
            (item.weight / defaultWeight.value) * props.resource.gpu,
          ).toString();
          await new Queue(item).updateQueue();
        });
      },
    });
  };
  const produceDataSeries = (n: number, total: number): number[] => {
    let arr = new Array(n).fill(0);
    for (let i = 0; i < total; i++) {
      var num = parseInt((Math.random() * n).toString());
      arr[num]++;
    }
    return arr;
  };

  const autoGenerateWeight = (): void => {
    let totalWeight = 0;
    if (weightType.value === 'cpu') {
      totalWeight = props.resource.cpu;
    } else if (weightType.value === 'memory') {
      totalWeight = Math.floor(props.resource.memory);
    } else if (weightType.value === 'gpu') {
      totalWeight = props.resource.gpu;
    }
    const weightArr = produceDataSeries(pagination.items.length, totalWeight);
    defaultWeight.value = 0;
    pagination.items.forEach((item, index) => {
      item.weight = weightArr[index];
      defaultWeight.value += item.weight;
    });
  };

  const queue = ref(null);
  const addQueue = (): void => {
    queue.value.open();
  };

  const capability = ref(null);
  const updateCapability = (item: Queue) => {
    capability.value.init(item);
    capability.value.open();
  };

  const reclaimableChanged = (item: Queue) => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.update_reclaimable'),
      content: {
        text: `${i18nLocal.t('operate.update_reclaimable')} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        await new Queue(param.item).updateQueue();
      },
    });
  };

  const getPredictResource = (item: Queue): string[] => {
    const cpu = Math.round((item.weight / defaultWeight.value) * props.resource.cpu);
    const memory = Math.round((item.weight / defaultWeight.value) * props.resource.memory);
    const gpu = Math.round((item.weight / defaultWeight.value) * props.resource.gpu);
    return [
      `${i18nLocal.t('tip.cpu')}:${cpu} ${i18nLocal.t('tip.memory')}:${memory}Gi ${i18nLocal.t('tip.gpu')}:${gpu}`,
    ];
  };

  const getCapability = (item: Queue): string => {
    if (!item.capability) return '-';
    const cpu = item.capability.cpu;
    const memory = item.capability.memory;
    const gpu = item.capability['nvidia.com/gpu'];
    return `${i18nLocal.t('tip.cpu')}: ${cpu} ${i18nLocal.t('tip.memory')}: ${memory} ${i18nLocal.t(
      'tip.gpu',
    )}: ${gpu}`;
  };

  const removeQueue = (item: Queue): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18n.t('resource.queue')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18n.t('resource.queue')])} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          await new Queue(param.item).deleteQueue();
          getQueueList();
        }
      },
    });
  };
</script>
