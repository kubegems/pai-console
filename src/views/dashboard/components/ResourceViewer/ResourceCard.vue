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
  <v-card class="primary--text" flat height="100%" theme="dark">
    <v-card-title class="text-h6">
      <v-btn class="elevation-0 mr-2 float-left" color="primary" dark fab small>
        <v-icon>{{ icon }}</v-icon>
      </v-btn>
      {{ title }}
      <div v-if="parseFloat(precent) > 100" class="alert">
        <v-icon color="orange">mdi-alert</v-icon>
      </div>
    </v-card-title>

    <v-card-subtitle class="pt-0">
      <div class="text-center">
        <v-progress-circular color="primary" :rotate="-90" :size="135" :value="parseInt(precent)" :width="15">
          <template #default>
            <div class="text-h6">
              {{ precent }}
            </div>
          </template>
        </v-progress-circular>
      </div>
    </v-card-subtitle>
    <v-card-actions class="pt-0">
      <v-spacer />
      <div class="text-body-1 text-center mb-1">
        {{ type === 'job' ? i18nLocal.t('tip.running') : i18nLocal.t('tip.allocated') }} {{ allocated }}
      </div>
      <v-spacer />
      <v-btn class="detail" color="primary" small text @click="openPanel">
        {{ i18nLocal.t('operate.detail') }}
      </v-btn>
    </v-card-actions>

    <ResourcePanel ref="panel" />
  </v-card>
</template>

<script lang="ts" setup>
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { computed, ref } from 'vue';

  import { useI18n } from '../../i18n';
  import ResourcePanel from './ResourcePanel.vue';

  const props = withDefaults(
    defineProps<{
      title: string;
      used: string;
      total: number;
      icon: string;
      type: string;
    }>(),
    {
      title: '',
      used: '',
      total: void 0,
      icon: '',
      type: '',
    },
  );

  const i18nLocal = useI18n();

  const panel = ref(null);
  const openPanel = () => {
    panel.value.init(props.type, props.used, props.total);
    panel.value.open();
  };

  const precent = computed((): string => {
    if (props.type === 'cpu') {
      return (props.total === 0 ? 0 : (sizeOfCpu(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    if (props.type === 'memory') {
      return (props.total === 0 ? 0 : (sizeOfStorage(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    if (props.type === 'gpu') {
      return (props.total === 0 ? 0 : (parseInt(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    return props.used;
  });

  const allocated = computed((): string => {
    if (props.type === 'cpu') {
      return `${props.used} / ${props.total.toFixed(1)}core`;
    }
    if (props.type === 'memory') {
      return `${sizeOfStorage(props.used).toFixed(1)}Gi / ${props.total.toFixed(1)}Gi`;
    }
    if (props.type === 'gpu') {
      return `${props.used} / ${props.total.toFixed(1)}`;
    }
    return `${props.used} / ${props.total}`;
  });
</script>

<style lang="scss" scoped>
  .title {
    font-size: 28px !important;
    margin-bottom: 10px;
    color: grey !important;
    font-weight: 400;
  }

  .alert {
    position: absolute;
    right: 15px;
    top: 15px;
  }

  .detail {
    position: absolute;
    right: 5px;
    bottom: 9px;
  }
</style>
