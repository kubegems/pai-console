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
  <BasePanel v-model="state.panel" icon="tabler:brand-python" title="Conda Template" :width="`60%`" @dispose="dispose">
    <template #content>
      <div :style="{ height: `calc((100vh - 64px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }">
        <v-row class="mt-3 mx-0">
          <v-col v-for="(item, index) in templates" :key="index" class="pt-0 px-3" cols="6">
            <CondaTemplateInfoCard :item="item" @openIntro="openIntro(item)" />
          </v-col>
        </v-row>
      </div>
    </template>
  </BasePanel>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { reactive } from 'vue';

  import CondaTemplateInfoCard from './CondaTemplateInfoCard.vue';

  withDefaults(
    defineProps<{
      templates?: any[];
    }>(),
    {
      templates: () => [],
    },
  );

  const store = useStore();

  const state = reactive({
    panel: false,
  });

  const open = () => {
    state.panel = true;
  };
  defineExpose({
    open,
  });

  const dispose = () => {
    state.panel = false;
  };

  const emit = defineEmits(['openIntro']);

  const openIntro = (item) => {
    emit('openIntro', item);
  };
</script>
