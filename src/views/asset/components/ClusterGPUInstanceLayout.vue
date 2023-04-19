<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
-->

<template>
  <v-container fluid>
    <BaseSplitContainer side-width="250px" :title="i18nLocal.t('resource.instance')" :tooltip="!!instance">
      <ClusterGpuInstanceTree slot="side" v-model="instance" @change="instanceChanged" />

      <div v-if="!!instance" slot="tooltip" class="text-caption" :style="{ maxWidth: '200px' }">
        <v-flex class="text-body-2 text-center primary white--text py-2">
          <v-icon color="white" left small> mdi-cloud </v-icon>
          <span>{{ i18nLocal.t('resource.instance') }}</span>
        </v-flex>
        <v-list class="pa-0 kubegems__tip" dense>
          <v-list-item>
            <v-list-item-content>
              <v-list-item-title>{{}}</v-list-item-title>
              <v-list-item-content class="text-caption kubegems__text">
                {{ instance.clusterName }}
              </v-list-item-content>
            </v-list-item-content>
          </v-list-item>
        </v-list>
      </div>
      <EmptyOverlay :text="i18nLocal.t('tip.select_instance').toString()" :visible="!instance" />

      <slot />
    </BaseSplitContainer>
  </v-container>
</template>

<script lang="ts" setup>
  import { useQuery, useRouter } from '@kubegems/extension/router';
  import { ref, watch } from 'vue';

  import { useI18n } from '../i18n';
  import ClusterGpuInstanceTree from './ClusterGpuInstanceTree.vue';
  import EmptyOverlay from './EmptyOverlay.vue';

  const i18nLocal = useI18n();
  const router = useRouter();
  const query = useQuery();

  const props = withDefaults(
    defineProps<{
      value: any;
    }>(),
    {
      value: undefined,
    },
  );

  const instance = ref(undefined);

  const instanceChanged = (): void => {
    router.replace({
      query: {
        ...query.value,
      },
    });
  };

  watch(
    () => props.value,
    (newValue) => {
      return newValue;
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>
