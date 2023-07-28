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
  <div class="mt-3 white rounded pa-4" :style="{ height: `${height}px`, overflowY: 'auto' }">
    <template v-if="fileItems.length > 0">
      <div v-for="(item, index) in fileItems" :key="index" class="file text-subtitle-2 kubegems__text">
        <div class="float-left file__item">
          <v-icon color="primary">mdi-file</v-icon>
          {{ item.name }}
        </div>
        <div class="kubegems__clear-float" />
      </div>
    </template>
    <div v-else class="text-center text-body-2 mt-12 kubegems__text">{{ i18n.t('data.no_data') }}</div>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { ComputedRef, computed, ref, watch } from 'vue';

  import { HubRepository, HubRepositoryFile } from '../../../../../api/hub';

  const props = withDefaults(
    defineProps<{
      item?: HubRepository;
    }>(),
    {
      item: undefined,
    },
  );

  const i18n = useGlobalI18n();
  const query = useQuery();
  const store = useStore();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 214) / store.state.Scale).toString());
  });

  const fileItems = ref<HubRepositoryFile[]>([]);
  const getFiles = async (): Promise<void> => {
    if (!query.value.manifest) return;
    const data = await new HubRepositoryFile().getFileList(
      query.value.project,
      query.value.repository,
      query.value.manifest,
      { noprocessing: true },
    );
    fileItems.value = data || [];
  };

  watch(
    () => props.item,
    async (newValue) => {
      if (!newValue) return;
      getFiles();
    },
    { immediate: true, deep: true },
  );
</script>

<style lang="scss" scoped>
  .file {
    line-height: 24px;
    font-size: 14px;

    &__size {
      width: 120px;
      text-align: center;
    }

    &__item {
      line-height: 25px;
    }
  }
</style>
