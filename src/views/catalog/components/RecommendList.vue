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
  <div class="mt-6">
    <v-card class="mb-3">
      <v-card-text class="pa-3">
        <div class="text-subtitle-1 mb-2"> {{ i18nLocal.t('tip.recommend_content') }} </div>
        <v-tabs v-model="tab" class="rounded-t" height="30">
          <v-tab v-for="item in tabItems" :key="item.value">
            <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
            {{ item.text }}
          </v-tab>
        </v-tabs>
      </v-card-text>
    </v-card>

    <ModelCard :kind="tabItems[tab].value" offset-y="412px" :online="online" :project="registry" recommend />
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';

  import ModelCard from '../../store/components/ModelCard/index.vue';
  import { useI18n } from '../i18n';

  withDefaults(
    defineProps<{
      registry?: string;
      online?: boolean;
    }>(),
    {
      registry: void 0,
      online: true,
    },
  );

  const i18nLocal = useI18n();

  const tab = ref(0);
  const tabItems = [
    { text: i18nLocal.t('tip.modelset'), value: 'models', icon: 'mdi:cube' },
    { text: i18nLocal.t('tip.dataset'), value: 'datasets', icon: 'mdi:database' },
  ];
</script>
