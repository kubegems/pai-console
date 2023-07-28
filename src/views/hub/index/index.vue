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

    <div id="hub__project" class="card" :style="{ height: `${height}px`, overflowY: 'auto', overflowX: 'hidden' }">
      <v-row v-scroll:#hub__project="_.debounce(scrolled, 50)" class="mt-0">
        <v-col v-for="(item, index) in items" :key="index" class="pt-0" cols="3">
          <v-hover #default="{ hover }">
            <v-card class="mx-auto pa-3" :elevation="hover ? 5 : 0" flat height="100%">
              <v-menu left>
                <template #activator="{ on }">
                  <v-btn class="float-right" icon>
                    <v-icon color="primary" small v-on="on"> mdi-cog </v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-card-text class="pa-2">
                    <v-flex>
                      <v-btn color="primary" small text @click="updateProject(item)">
                        {{ i18n.t('operate.edit') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="error" small text @click="removeProject(item)">
                        {{ i18n.t('operate.delete') }}
                      </v-btn>
                    </v-flex>
                  </v-card-text>
                </v-card>
              </v-menu>
              <div class="text-h6 primary--text">
                <v-menu
                  v-if="item.name.length > 30"
                  bottom
                  :close-delay="200"
                  max-width="350"
                  min-width="80"
                  open-on-hover
                  right
                >
                  <template #activator="{ on }">
                    <div class="float-left card__name" v-on="on">
                      {{ item.name }}
                    </div>
                  </template>
                  <v-card>
                    <v-card-text class="pa-3 text-body-2"> {{ item.name }} </v-card-text>
                  </v-card>
                </v-menu>
                <div v-else class="float-left card__name">
                  {{ item.name }}
                </div>
                <div class="kubegems__clear-float" />
              </div>
              <div class="mb-2 text-caption">
                Modified By {{ moment(item.modified).format('YYYY-MM-DD HH:mm:ss') }}
              </div>
              <v-divider />
              <v-list-item class="px-0" three-line>
                <v-list-item-avatar class="primary--text" size="80" tile>
                  <BaseLogo icon-name="modelx" :width="70" />
                </v-list-item-avatar>
                <v-list-item-content class="card__content">
                  {{ item.annotations ? item.annotations['description'] : '' }}
                </v-list-item-content>
              </v-list-item>

              <v-card-actions class="px-0">
                <v-spacer />
                <v-spacer />
                <v-spacer />
                <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc text-end">
                  <v-btn class="px-1" color="primary" small text @click="toManagment(item)">
                    {{ i18nLocal.t('operate.manage') }}
                  </v-btn>
                </v-list-item-subtitle>
              </v-card-actions>
            </v-card>
          </v-hover>
        </v-col>
        <v-col class="pt-0" cols="3">
          <v-hover #default="{ hover }">
            <v-card
              class="kubegems__full-height kubegems__pointer"
              :elevation="hover ? 5 : 0"
              flat
              min-height="244"
              @click="addProject"
            >
              <v-card-text class="pa-0 kubegems__full-height">
                <v-list-item class="kubegems__full-height" three-line>
                  <v-list-item-content>
                    <div block class="text-h6 primary--text text-center">
                      <v-icon class="mt-n1" color="primary">mdi-plus-box</v-icon>
                      {{ i18n.t('operate.add_c', [i18nLocal.t('tip.project')]) }}
                    </div>
                  </v-list-item-content>
                </v-list-item>
              </v-card-text>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>

      <div v-if="state.loading" class="my-3 py-2 text-center card__scroll__loading">
        <BaseDropProgress :progress="config.layout.PLATFORM" />
      </div>

      <v-btn
        bottom
        class="card__top"
        color="primary"
        direction="left"
        fab
        fixed
        right
        transition="slide-x-reverse-transition"
        @click="addProject"
      >
        <v-icon>mdi-plus</v-icon>
      </v-btn>

      <v-btn
        v-if="offsetTop"
        bottom
        class="card__top_s"
        color="primary"
        direction="left"
        fab
        fixed
        right
        transition="slide-x-reverse-transition"
        @click="goToTop"
      >
        <v-icon>mdi-chevron-double-up</v-icon>
      </v-btn>
    </div>

    <ProjectForm ref="project" @refresh="getProjectList(false, true)" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import _ from 'lodash';
  import moment from 'moment';
  import { ComputedRef, computed, onMounted, reactive, ref } from 'vue';

  import { AIHunPaginationRequest, HubProject } from '../../../api/hub';
  import ProjectForm from './components/ProjectForm.vue';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const router = useRouter();
  const routeParams = useParams();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 260) / store.state.Scale).toString());
  });

  const project = ref(null);
  const addProject = (): void => {
    project.value.open();
  };

  const updateProject = (item: HubProject): void => {
    project.value.init(item);
    project.value.open();
  };

  const removeProject = (item: HubProject) => {
    store.commit('SET_CONFIRM', {
      title: `${i18n.t('operate.delete')} ${i18nLocal.t('tip.project')}`,
      content: {
        text: `${i18n.t('operate.delete')} ${i18nLocal.t('tip.project')} ${item.name}`,
        type: 'delete',
        name: item.name,
      },
      param: { item },
      doFunc: async (param) => {
        await new HubProject({ name: param.item.name }).deleteProject();
        getProjectList(false, true);
      },
    });
  };

  let pagination: AIHunPaginationRequest = reactive<AIHunPaginationRequest>({
    limit: 28,
    continue: '',
  });
  const lastContinue = ref('');
  const items = ref<HubProject[]>([]);
  const getProjectList = async (append = false, refresh = false): Promise<void> => {
    if (!refresh) lastContinue.value = pagination.continue;
    let _data = await new HubProject().getProjectList({
      limit: pagination.limit,
      continue: refresh ? lastContinue.value : pagination.continue,
    });
    if (append) {
      items.value = items.value.concat(_data.items);
    } else {
      items.value = _data.items;
    }
    pagination.continue = _data.continue as string;
  };

  const toManagment = (item: HubProject): void => {
    router.push({
      name: 'admin-pai-hub-managment-detail',
      params: { ...routeParams.value, name: item.name },
      query: { framework: '', task: '', search: '', license: '' },
    });
  };

  onMounted(() => {
    getProjectList();
  });

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('hub__project').clientHeight >= e.target.scrollHeight - 1) {
      if (!pagination.continue) return;
      state.loading = true;
      await getProjectList(true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('hub__project');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__name {
      white-space: nowrap;
      overflow: auto;
      word-break: break-word;
      text-overflow: ellipsis;
      width: 90%;
    }

    &__title {
      word-break: break-word;
      white-space: break-spaces;
      font-weight: bold;
      min-height: 38px;
      max-height: 57px;
    }

    &__top {
      bottom: 75px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__top_s {
      bottom: 130px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__scroll {
      &__loading {
        position: relative;
        height: 70px;
      }
    }

    &__desc {
      line-height: 24px;

      &__wd {
        min-width: 145px;
      }
    }

    &__content {
      max-height: 105px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }
</style>
