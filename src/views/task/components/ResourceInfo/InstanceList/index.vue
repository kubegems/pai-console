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
    <v-simple-table class="mx-2 pa-2 pb-3">
      <template #default>
        <thead>
          <tr>
            <th class="text-left">{{ i18nLocal.t('table.instance_id') }}</th>
            <!-- <th class="text-left"> {{ i18nLocal.t('table.instance_spec') }} </th> -->
            <th class="text-left"> {{ i18nLocal.t('table.instance_status') }} </th>
            <th class="text-left"> {{ i18nLocal.t('table.restart') }} </th>
            <th class="text-left">{{ i18nLocal.t('table.age') }}</th>
            <th class="text-left">{{ i18nLocal.t('table.instance_ip') }}</th>
            <th class="text-left"> {{ i18nLocal.t('table.host_ip') }} </th>
            <th class="text-left" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in podItems" :key="index">
            <td>
              {{ item.metadata.name }}

              <v-btn color="primary" icon small @click="openContainerLog(item)">
                <v-icon color="primary" small>mdi-file-document</v-icon>
              </v-btn>
              <v-btn color="primary" icon small @click="openTerminal(item)">
                <v-icon color="primary" small>mdi-console</v-icon>
              </v-btn>
            </td>
            <!-- <td /> -->
            <td>
              <EventTip for="pai" :item="item" kind="Pod">
                <template #trigger>
                  <span
                    :class="`v-avatar mr-2 ${
                      ['ContainerCreating', 'Pending', 'Terminating', 'PodInitializing'].indexOf(usePodStatus(item)) >
                      -1
                        ? 'kubegems__waiting-flashing'
                        : ''
                    }`"
                    :style="{
                      height: '10px',
                      minWidth: '10px',
                      width: '10px',
                      marginTop: '-2px',
                      backgroundColor: `${
                        POD_STATUS_COLOR[usePodStatus(item)] || config.theme.THEME_COLOR_EXTEND.error
                      }`,
                    }"
                  />
                  <span>
                    {{ usePodStatus(item) }}
                  </span>
                  <span>
                    ({{
                      item.status && item.status.containerStatuses
                        ? item.status.containerStatuses.filter((c) => {
                            return c.ready;
                          }).length
                        : 0
                    }}/{{ item.spec.containers.length }})
                  </span>
                </template>
              </EventTip>
            </td>
            <td>{{ getRestart(item.status.containerStatuses) }}</td>
            <td>{{ item.status.startTime ? moment(item.status.startTime, 'YYYY-MM-DDTHH:mm:ssZ').fromNow() : '' }}</td>
            <td>{{ item.status.podIP }}</td>
            <td>{{ item.status.hostIP }}</td>
          </tr>
        </tbody>
      </template>
    </v-simple-table>

    <RemoteShell ref="shell" @openWebShell="openWebShell" />
    <Terminal ref="terminal" :config="config" />
    <ContainerLog ref="containerLog" :config="config" />
  </div>
</template>

<script lang="ts" setup>
  import { usePodStatus } from '@kubegems/api/hooks/pod';
  import { Pod } from '@kubegems/api/typed/pod';
  import ContainerLog from '@kubegems/components/logicComponents/ContainerLog.vue';
  import EventTip from '@kubegems/components/logicComponents/EventTip.vue';
  import Terminal from '@kubegems/components/logicComponents/Terminal/index.vue';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import moment from 'moment';
  import { ref, watch } from 'vue';

  import { Job } from '../../../../../api/job';
  import config from '../../../../../config.json';
  import { useI18n } from '../../../i18n';
  import RemoteShell from './RemoteShell.vue';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const i18nLocal = useI18n();

  const podItems = ref<Pod[]>([]);
  const getPodList = async (): Promise<void> => {
    podItems.value = await new Job(props.job).getPodListInJob({ noprocessing: true });
  };

  const getRestart = (containerStatuses: any[]): number => {
    let sum = 0;
    if (containerStatuses) {
      containerStatuses.forEach((con) => {
        sum += con.restartCount;
      });
    }
    return sum;
  };

  watch(
    () => props.job,
    (newValue) => {
      if (newValue && newValue.name) {
        getPodList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const shell = ref(null);
  const openTerminal = (item: Pod): void => {
    shell.value.init(item);
    shell.value.open();
  };

  const terminal = ref(null);
  const openWebShell = (pod: Pod): void => {
    const container = pod.spec.containers[0].name;
    const item = {
      namespace: pod.metadata.namespace,
      name: pod.metadata.name,
      containers: pod.status.containerStatuses,
    };
    terminal.value.init(container, item, 'shell', false, true);
    terminal.value.open();
  };

  const containerLog = ref(null);
  const openContainerLog = (pod: Pod) => {
    const container = pod.spec.containers?.length > 0 ? pod.spec.containers[0].name : '';
    const item = {
      namespace: pod.metadata.namespace,
      name: pod.metadata.name,
      containers: pod.status.containerStatuses?.concat(
        pod.spec.initContainers
          ? pod.spec.initContainers.map((i) => {
              return { ...i, showName: `${i.name} (init)` } as any;
            })
          : [],
      ),
    };
    containerLog.value.init(container, item, false, true);
    containerLog.value.open();
  };
</script>
