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
  <div class="white rounded mt-3 pa-4" :style="{ height: `${height}px`, overflowY: 'auto' }">
    <Markdown v-if="content" :content="content" />
    <div v-else class="text-center text-body-2 mt-12 kubegems__text">{{ i18n.t('data.no_data') }}</div>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { ComputedRef, computed, ref, watch } from 'vue';

  import Markdown from './Markdown.vue';

  const i18n = useGlobalI18n();
  const store = useStore();
  const query = useQuery();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 214) / store.state.Scale).toString());
  });

  const content = ref<string>('');
  const getRepository = async (): Promise<void> => {
    let xhr = new XMLHttpRequest();
    xhr.open(
      'get',
      `${window.location.origin}/api/v1/pai-hub/projects/${query.value.project}/repositories/${query.value.repository}/manifests/${query.value.manifest}/files/README.md`,
    );
    xhr.send();
    xhr.onload = function () {
      content.value = xhr.responseText || '';
    };
  };

  watch(
    () => query.value.manifest,
    (newValue) => {
      if (newValue) getRepository();
    },
    { deep: true, immediate: true },
  );
</script>
