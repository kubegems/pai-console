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
  <v-card class="white" elevation="0">
    <div class="d-flex align-center px-4 pt-3">
      <v-icon color="primary" size="30">{{ icon }}</v-icon>
      <div class="mx-4">
        <h4 class="text-h6 primary--text"> {{ title }} </h4>
      </div>
      <v-btn class="detail" color="primary" small text @click="openPanel">
        {{ i18nLocal.t('operate.detail') }}
      </v-btn>
    </div>
    <div class="pa-5 pt-2">
      <div class="d-flex align-center mt-2 primary--text">
        <div class="pr-4 py-2">
          <h6 class="text-subtitle-2">
            {{ type === 'job' ? i18nLocal.t('tip.running') : i18nLocal.t('tip.allocated') }}
          </h6>
          <span class="font-weight-medium">{{ allocated.used }}</span>
        </div>

        <div class="px-3 py-2">
          <h6 class="text-subtitle-2"> {{ i18nLocal.t('tip.total') }} </h6>
          <span class="font-weight-medium">{{ allocated.total }}</span>
        </div>
        <v-spacer />
        <div class="px-3 py-2 text-h6">
          {{ precent }}
        </div>
      </div>
      <v-sparkline
        auto-draw
        color="primary"
        fill
        :height="38"
        :line-width="2"
        :padding="2"
        smooth
        :value="[0, 2, 5, 9, 5, 10, 3, 5, 0, 0, 1, 8, 2, 9, 0]"
      />
    </div>

    <ResourcePanel ref="panel" />
  </v-card>
</template>

<script lang="ts" setup>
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
      return (props.total === 0 ? 0 : (parseFloat(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    if (props.type === 'memory') {
      return (props.total === 0 ? 0 : (parseFloat(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    if (props.type === 'gpu') {
      return (props.total === 0 ? 0 : (parseInt(props.used) / props.total) * 100).toFixed(0) + '%';
    }
    return props.used;
  });

  const allocated = computed((): any => {
    if (props.type === 'cpu') {
      return { used: `${props.used}core`, total: `${props.total.toFixed(1)}core` };
    }
    if (props.type === 'memory') {
      return { used: `${props.used}Gi`, total: `${props.total.toFixed(1)}Gi` };
    }
    if (props.type === 'gpu') {
      return { used: `${props.used}`, total: `${props.total.toFixed(1)}` };
    }
    return { used: `${props.used}`, total: `${props.total}` };
  });
</script>

<style lang="scss" scoped>
  .title {
    font-size: 28px !important;
    margin-bottom: 10px;
    color: grey !important;
    font-weight: 400;
  }

  .detail {
    position: absolute;
    right: 10px;
    top: 16px;
  }
</style>
