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
    <BaseBreadcrumb />

    <v-row class="mt-3">
      <v-col v-for="(item, index) in clusterItems" :key="index" class="pt-0" cols="3">
        <v-hover #default="{ hover }">
          <v-card class="mx-auto" :elevation="hover ? 5 : 0" flat height="100%">
            <v-list-item three-line>
              <v-list-item-avatar class="primary--text" size="80" tile>
                <BaseLogo :icon-name="item.Vendor" :width="70" />
              </v-list-item-avatar>
              <v-list-item-content>
                <v-list-item-title class="text-h6 mb-1">
                  <a @click="toClusterDetail(item)">{{ item.ClusterName }}</a>
                </v-list-item-title>
                <v-list-item-subtitle>
                  <span class="text-body-2"> {{ $t('table.kubernetes_version') }} : </span>
                  {{ item.Version === '' ? '-' : item.Version }}
                </v-list-item-subtitle>
                <v-list-item-subtitle>
                  <span class="text-body-2"> APIServer : </span>
                  {{ item.APIServer === '' ? '-' : item.APIServer }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-card-actions>
              <v-spacer />
              <v-btn color="primary" small text @click="toClusterDetail(item)">
                {{ i18n.t('operate.detail') }}
              </v-btn>
              <v-btn color="error" small text @click="removeCluster(item)"> {{ i18n.t('operate.delete') }} </v-btn>
            </v-card-actions>
          </v-card>
        </v-hover>
      </v-col>
      <v-col class="pt-0" cols="3">
        <v-card class="kubegems__full-height" flat min-height="168">
          <v-card-text class="pa-0 kubegems__full-height">
            <v-list-item class="kubegems__full-height" three-line>
              <v-list-item-content>
                <v-btn block class="text-h6" color="primary" text @click="importCluster">
                  <v-icon left>mdi-download-box</v-icon>
                  {{ i18nLocal.t('operate.import_c', [i18n.t('resource.cluster')]) }}
                </v-btn>
              </v-list-item-content>
            </v-list-item>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <ImportCluster ref="cluster" @refresh="getClusterList" />
  </v-container>
</template>

<script lang="ts" setup>
  import { Cluster } from '@kubegems/api/typed/cluster';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { ref } from 'vue';

  import ImportCluster from './components/ImportCluster.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const clusterItems = ref<Cluster[]>([]);

  const getClusterList = () => {
    return;
  };

  const cluster = ref(null);
  const importCluster = (): void => {
    cluster.value.open();
  };

  const toClusterDetail = (item: Cluster) => {
    return item;
  };

  const removeCluster = (item: Cluster) => {
    return item;
  };
</script>
