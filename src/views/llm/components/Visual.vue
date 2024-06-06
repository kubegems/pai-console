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
  <div class="visual__div" :style="{ height: `calc(100vh - ${130 * store.state.Scale}px)` }">
    <v-card v-if="isRunning" class="rounded">
      <iframe
        v-show="!state.loading"
        allow="*"
        class="visual__iframe"
        :src="src"
        :style="{ height: `calc(100vh - ${130 * store.state.Scale}px)` }"
        @load="loaded"
      />
    </v-card>
    <v-card v-else height="100%" outlined>
      <div class="kubegems__full-center text-body-1 font-weight-regular d-flex">
        <v-icon
          :class="{
            'kubegems__waiting-circle-flashing': true,
            'mr-2': true,
          }"
          color="warning"
          size="24"
          :style="{ marginTop: '0px' }"
        >
          mdi-refresh
        </v-icon>
        {{ i18nLocal.t('tip.loading') }}
      </div>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { computed, reactive, ref, watch } from 'vue';

  import { Job } from '../../../api/job';
  import { VisualConfig } from '../../../api/visualconfig';
  import { useI18n } from '../i18n';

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

  const state = reactive({
    loading: true,
  });

  const src = computed(() => {
    return visualConfig.value?.status?.tensorboard?.host || '';
  });

  const isRunning = computed(() => {
    return visualConfig.value?.status?.status === 'ready';
  });

  const visualConfig = ref<VisualConfig>(void 0);
  const getVisualConfigList = async () => {
    const data = await new VisualConfig({
      name: props.job.name,
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getVisualConfig({ noprocessing: true });
    if (data && data?.name) visualConfig.value = data;
  };

  watch(
    () => props.job,
    (newValue) => {
      if (newValue && newValue.name) {
        getVisualConfigList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const loaded = () => {
    state.loading = false;
  };
</script>

<style lang="scss" scoped>
  .visual {
    &__iframe {
      width: 100%;
      border: none;
    }

    &__div {
      width: 100%;
      border: none;
    }
  }
</style>
