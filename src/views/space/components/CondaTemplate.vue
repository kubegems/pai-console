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
  <div>
    <v-flex class="text--primary text-body-1 mt-6 font-weight-regular d-flex">
      Conda Template
      <v-spacer />
      <v-btn color="primary" small text @click.stop="openCondaPanel">
        {{ i18nLocal.t('tip.more') }}
      </v-btn>
    </v-flex>
    <div v-if="condaTemplates.length" class="swiper-container swiper-conda mt-3 pr-5" :style="{ position: 'relative' }">
      <div class="swiper-wrapper">
        <div v-for="(item, index) in condaTemplates" :key="index" class="swiper-slide">
          <CondaTemplateInfoCard
            :color="['lightprimary', 'lightsecondary', 'lightwarning'][index % 3]"
            :item="item"
            @openIntro="openIntro"
          />
        </div>
      </div>
      <div class="swiper-button-prev">
        <v-btn icon @click.stop="slidePrev">
          <v-icon size="45">mdi-chevron-left</v-icon>
        </v-btn>
      </div>
      <div class="swiper-button-next">
        <v-btn icon @click.stop="slideNext">
          <v-icon size="45">mdi-chevron-right</v-icon>
        </v-btn>
      </div>
      <div class="d-flex justify-center mt-2">
        <div
          v-for="index in condaTemplates.length >= 3 ? condaTemplates.length - 2 : 1"
          :key="index"
          class="point"
          :style="{ backgroundColor: index === (swiper ? swiper.activeIndex + 1 : 1) ? '#5D87FF' : '#EFEFEF' }"
        />
      </div>
    </div>
    <div v-else class="py-5 text-center">{{ i18n.t('data.no_data') }}</div>

    <v-flex class="text--primary text-body-1 mt-3 font-weight-regular"> {{ i18nLocal.t('tip.view_my_conda') }} </v-flex>
    <div
      id="conda__space"
      class="card"
      :style="{ height: `calc((100vh - 502px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
    >
      <v-row v-scroll:#conda__space="_.debounce(scrolled, 50)" class="mt-3">
        <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="6">
          <v-hover #default="{ hover }">
            <v-card class="mx-auto pa-4" :elevation="hover ? 5 : -1" outlined :style="{ position: 'relative' }">
              <v-menu v-if="item.creator === store.state.User.Username" left>
                <template #activator="{ on }">
                  <v-btn class="float-right" icon v-on="on">
                    <v-icon color="primary" small> mdi-cog </v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-card-text class="pa-2">
                    <v-flex>
                      <v-btn color="primary" small text @click="resetConda(item)">
                        {{ i18nLocal.t('operate.reset') }}
                      </v-btn>
                    </v-flex>
                    <v-flex v-if="!item.public">
                      <v-btn color="primary" small text @click="shareConda(item, true)">
                        {{ i18nLocal.t('operate.share') }}
                      </v-btn>
                    </v-flex>
                    <v-flex v-else>
                      <v-btn color="error" small text @click="shareConda(item, false)">
                        {{ i18nLocal.t('operate.cancel_share') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="primary" small text @click="editConda(item)">
                        {{ i18n.t('operate.edit') }}
                      </v-btn>
                    </v-flex>
                    <v-flex>
                      <v-btn color="error" small text @click="removeConda(item)">
                        {{ i18n.t('operate.delete') }}
                      </v-btn>
                    </v-flex>
                  </v-card-text>
                </v-card>
              </v-menu>
              <div class="card__div">
                <div class="float-left mr-4">
                  <v-avatar
                    class="primary--text font-weight-medium"
                    color="white"
                    rounded
                    :size="64"
                    :style="{ minWidth: `64px`, width: `64px` }"
                  >
                    <img src="/icon/common/conda.png" width="56px" />
                  </v-avatar>
                </div>
                <div class="float-left card__name text-subtitle-2 font-weight-medium mt-1">
                  <div class="text-body-1 text--primary d-flex" :style="{ height: '28px', lineHeight: '28px' }"
                    >{{ item.displayName || item.name }}
                    <JobStatusTip
                      v-if="getDownloader(item) && getDownloader(item).phase !== 'Succeeded'"
                      :downloaders="[getDownloader(item)]"
                      :name="item.name"
                      :tenant="item.tenant"
                    >
                      <template #trigger>
                        <v-icon
                          :class="{
                            'kubegems__waiting-circle-flashing': true,
                            'ml-1': true,
                          }"
                          color="warning"
                          size="20px"
                          :style="{ marginTop: '4px' }"
                          >mdi-refresh</v-icon
                        >
                      </template>
                    </JobStatusTip>
                    <v-btn
                      v-if="
                        getDownloader(item) &&
                        ['Succeeded', 'Stopped'].indexOf(getDownloader(item).phase) === -1 &&
                        getDownloader(item).podStatus === 'Running'
                      "
                      color="primary"
                      icon
                      small
                      @click.stop="openContainerLog(item)"
                    >
                      <v-icon size="20">mdi-clipboard-text-outline</v-icon>
                    </v-btn>
                    <div
                      v-if="item.deletedAt"
                      class="lighterror error--text text-body-2 font-weight-medium px-1 ml-1"
                      :style="{ lineHeight: '28px', borderRadius: '3px' }"
                    >
                      InDelete
                    </div>
                  </div>

                  <div class="text-body-2 mt-1 card__desc text--secondary">
                    <div class="float-left d-flex">
                      <v-icon class="mr-1" size="20" :style="{ marginTop: '2px' }">mdi-language-python</v-icon>
                      Python: {{ getPythonVersion(item) ? getPythonVersion(item).config.version : '-' }}
                    </div>
                    <div class="float-left">
                      <v-icon class="kubegems__dot">mdi-circle-small</v-icon>
                    </div>
                    <div class="float-left d-flex">
                      <v-icon class="mr-1" size="20" :style="{ marginTop: '2px' }"
                        >mdi-format-list-bulleted-square</v-icon
                      >
                      Requires:&nbsp;<Collapse :chips="getConvertRequireItems(item)" icon="logos:python" />
                    </div>
                    <div class="float-left">
                      <v-icon class="kubegems__dot">mdi-circle-small</v-icon>
                    </div>
                    <div class="float-left d-flex">
                      <v-icon class="mr-1" size="20" :style="{ marginTop: '2px' }">mdi-chart-donut</v-icon>
                      Size: {{ item.status.sizeShow }}
                    </div>
                    <template v-if="item.public">
                      <div class="float-left">
                        <v-icon class="kubegems__dot">mdi-circle-small</v-icon>
                      </div>
                      <div class="float-left">
                        <v-chip class="success--text lightsuccess font-weight-medium" label small>
                          {{ i18nLocal.t('tip.public') }}
                        </v-chip>
                      </div>
                    </template>
                  </div>
                </div>
                <div class="kubegems__clear-float" />
              </div>
            </v-card>
          </v-hover>
        </v-col>
        <v-col class="pt-0" cols="6">
          <v-hover #default="{ hover }">
            <v-card
              class="kubegems__full-height kubegems__pointer"
              :elevation="hover ? 5 : -1"
              min-height="97"
              outlined
              @click="createConda"
            >
              <v-card-text class="pa-0 kubegems__full-height">
                <v-list-item class="kubegems__full-height" three-line>
                  <v-list-item-content>
                    <div block class="text-h6 primary--text justify-center d-flex">
                      {{ i18n.t('operate.create_c', [i18nLocal.t('resource.conda')]) }}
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
        color="white"
        direction="left"
        fab
        fixed
        right
        transition="slide-x-reverse-transition"
        @click="createConda"
      >
        <img src="/icon/common/plus.png" width="30px" />
      </v-btn>

      <v-btn
        v-if="offsetTop"
        bottom
        class="card__top_s"
        color="white"
        direction="left"
        fab
        fixed
        right
        transition="slide-x-reverse-transition"
        @click="goToTop"
      >
        <img src="/icon/common/up.png" width="30px" />
      </v-btn>
    </div>
    <ContainerLog ref="containerLog" :config="config" />
    <CondaTemplateIntro ref="intro" @refresh="refresh" />
    <CondaTemplatePanel ref="condaPanel" :templates="condaTemplates" @openIntro="openIntro" />
  </div>
</template>

<script lang="ts" setup>
  import { Pod } from '@kubegems/api/typed/pod';
  import { convertResponse2List } from '@kubegems/api/utils';
  import ContainerLog from '@kubegems/components/logicComponents/ContainerLog.vue';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import { randomString, sleep } from '@kubegems/libs/utils/helpers';
  import _ from 'lodash';
  import Swiper from 'swiper/core';
  import { onMounted, reactive, ref, watch } from 'vue';

  import { Downloader } from '../../../api/base';
  import { Conda } from '../../../api/conda';
  import { Template } from '../../../api/template';
  import { INIT_PYTHON_JOB_IMAGE } from '../../../constants/job';
  import JobStatusTip from '../../components/JobStatusTip.vue';
  import { useI18n } from '../i18n';
  import Collapse from './Collapse.vue';
  import CondaTemplateInfoCard from './CondaTemplateInfoCard.vue';
  import CondaTemplateIntro from './CondaTemplateIntro/index.vue';
  import CondaTemplatePanel from './CondaTemplatePanel.vue';

  import 'swiper/swiper-bundle.css';

  const props = withDefaults(
    defineProps<{
      items?: Conda[];
    }>(),
    {
      items: () => [],
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const swiper = ref<Swiper>();
  const condaTemplates = ref([]);
  const getTemplateList = async () => {
    const data = await new Template({ kind: 'conda' }).getTemplateList({
      region: store.getters.Region().RegionName,
      page: 1,
      size: 1000,
      noprocessing: true,
    });
    condaTemplates.value = convertResponse2List(data);
    await sleep(200);
    swiper.value = new Swiper('.swiper-conda', {
      slidesPerView: 3,
      loopFillGroupWithBlank: true,
      pagination: {
        el: '.swiper-pagination',
        type: 'fraction',
      },
      autoplay: {
        delay: 10000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      loop: false,
    });
  };

  const slidePrev = () => {
    swiper.value?.slidePrev();
  };
  const slideNext = () => {
    swiper.value?.slideNext();
  };

  onMounted(() => {
    getTemplateList();
  });

  let pagination: Pagination<Conda> = reactive<Pagination<Conda>>({
    page: 1,
    size: 30,
    pageCount: 0,
    items: [],
    search: '',
  });

  watch(
    () => props.items,
    (newValue) => {
      if (newValue) {
        pagination.items = newValue;
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const emit = defineEmits(['edit', 'remove', 'detail', 'load', 'create']);

  const createConda = () => {
    emit('create');
  };

  const editConda = (item: Conda): void => {
    emit('edit', item);
  };

  const removeConda = (item: Conda): void => {
    emit('remove', item);
  };

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (
      e.target.scrollTop + (document.getElementById('conda__space') as any).clientHeight >=
      e.target.scrollHeight - 10
    ) {
      if (pagination.pageCount <= pagination.page) return;
      pagination.page += 1;
      state.loading = true;
      emit('load', pagination.page, pagination.size, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('conda__space');
    container?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const getDownloader = (item: Conda): Downloader => {
    const downloads = item.downloaders;
    const _d = downloads?.find((d) => (d?.kind === 'Clone' || d?.kind === 'PythonEnv') && d?.phase === 'Running');
    return _d as any;
  };

  const getPythonVersion = (item: Conda): Downloader => {
    const downloads = item.downloaders;
    const _d = downloads?.find((d) => d?.kind === 'Clone' || d?.kind === 'PythonEnv');
    return _d as any;
  };

  const getConvertRequireItems = (item: Conda) => {
    try {
      const download = item.downloaders.find((d) => {
        return d.kind === 'Clone' || d.kind === 'PythonEnv';
      });
      if (!download) return {};
      const requires: any = {};
      const packages = download.config.requires?.split(new RegExp(';|\n', 'g'));
      packages?.forEach((pkg) => {
        const [name, version] = pkg?.split(new RegExp('==|>=', 'g'));
        if (name) requires[name] = version || 'latest';
      });
      return requires;
    } catch (error) {
      console.error(error);
      return {};
    }
  };

  const resetConda = (item: Conda) => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.reset'),
      content: {
        text: `${i18nLocal.t('operate.reset')} ${i18nLocal.t(`resource.conda`)} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          const [downloader] = param.item.downloaders;
          const _downloader = new Downloader({
            name: `${param.item.name}-init-python-${randomString(6)}`,
            kind: 'PythonEnv',
            config: {
              image: INIT_PYTHON_JOB_IMAGE,
              requires: downloader?.config?.requires || '',
              version: downloader?.config?.version || '',
              reset: 'true',
            },
            storageSetKind: downloader.storageSetKind,
            storageSetName: downloader.storageSetName,
          });
          param.item.downloaders.push(_downloader);
          await new Conda(param.item).updateConda();
          await sleep(500);
          emit('load', pagination.page, pagination.size, false);
        }
      },
    });
  };

  const shareConda = (item: Conda, state: boolean) => {
    store.commit('SET_CONFIRM', {
      title: state ? i18nLocal.t('operate.share') : i18nLocal.t('operate.cancel_share'),
      content: {
        text: `${state ? i18nLocal.t('operate.share') : i18nLocal.t('operate.cancel_share')} ${i18nLocal.t(
          `resource.conda`,
        )} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.public = state;
          await new Conda(param.item).updateConda();
          await sleep(500);
          emit('load', pagination.page, pagination.size, false);
        }
      },
    });
  };

  const containerLog = ref<any>(void 0);
  const openContainerLog = async (item: Conda) => {
    const download = getDownloader(item);
    if (!download.podName) {
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.no_pod'),
        color: 'warning',
      });
      return;
    }

    const pod = await new Pod({ metadata: { name: download.podName, namespace: SERVICE_PAI } }).getPod(
      store.getters.Region().ClusterName,
      { noprocessing: true },
    );

    const container = (pod.spec?.containers?.length || 0) > 0 ? pod.spec?.containers[0].name : '';
    const _item = {
      namespace: pod.metadata?.namespace,
      name: pod.metadata?.name,
      containers: pod.status?.containerStatuses?.concat(
        pod.spec?.initContainers
          ? pod.spec?.initContainers?.map((i) => {
              return { ...i, showName: `${i.name} (init)` } as any;
            })
          : [],
      ),
    };
    containerLog.value.init(container, _item, false, true);
    containerLog.value.open();
  };

  const intro = ref<any>(void 0);
  const openIntro = (item) => {
    intro.value.open(item.config.apply);
  };

  const refresh = () => {
    emit('load', pagination.page, pagination.size, false);
  };

  const condaPanel = ref<any>(void 0);
  const openCondaPanel = () => {
    condaPanel.value.open();
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__linear {
      position: absolute;
      left: 0;
      bottom: 0;
    }

    &__title {
      word-break: break-word;
      white-space: break-spaces;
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
    }

    &__content {
      max-height: 82px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }

  .point {
    width: 8px;
    height: 8px;
    background-color: #efefef;
    border-radius: 8px;
    margin-right: 4px;
    margin-left: 4px;
  }
</style>

<style>
  .swiper-button-next:after,
  .swiper-rtl .swiper-button-prev:after {
    content: '';
  }
  .swiper-button-prev:after,
  .swiper-rtl .swiper-button-next:after {
    content: '';
  }

  .swiper-button-prev,
  .swiper-button-next {
    display: none;
  }

  .swiper-container:hover .swiper-button-prev {
    display: flex;
  }
  .swiper-container:hover .swiper-button-next {
    display: flex;
  }
</style>
