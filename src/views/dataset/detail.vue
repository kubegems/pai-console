<template>
  <v-container fluid>
    <BaseRegionHeader />
    <BaseBreadcrumb>
      <template #extend>
        <v-flex class="kubegems__full-right">
          <v-btn class="mr-2" color="primary" text @click="getDatasetDetail">
            <v-icon small>mdi-refresh</v-icon>
            {{ i18n.t('operate.refresh') }}
          </v-btn>
          <v-menu left>
            <template #activator="{ on }">
              <v-btn icon>
                <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="pa-2">
                <v-flex>
                  <v-btn color="primary" small text @click="editDataset">
                    {{ i18n.t('operate.edit') }}
                  </v-btn>
                </v-flex>
                <v-flex>
                  <v-btn color="error" small text @click="removeDataset">
                    {{ i18n.t('operate.delete') }}
                  </v-btn>
                </v-flex>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-flex>
      </template>
    </BaseBreadcrumb>

    <v-card outlined>
      <v-card-text class="pa-0">
        <v-tabs :key="k" v-model="tab" class="rounded-t pa-3" height="30" @change="tabChanged">
          <v-tab v-for="item in tabItems" :key="item.tab">
            {{ item.text }}
          </v-tab>
        </v-tabs>
      </v-card-text>
    </v-card>

    <component
      :is="tabItems[tab].value"
      v-if="inited || tabItems[tab].tab === 'info' || tabItems[tab].tab === 'setting' || tabItems[tab].tab === 'task'"
      kind="dataset"
      :set="dataset"
      @refresh="getDatasetDetail"
    />
    <v-card v-else class="mt-3 inited" outlined>
      <div class="kubegems__full-center text-body-1 font-weight-regular d-flex">
        {{ commonI18nLocal.t('tip.initing') }}
        <v-icon
          :class="{
            'mr-1': true,
            'kubegems__waiting-circle-flashing': true,
          }"
          color="white"
          small
        >
          mdi-loading
        </v-icon>
      </div>
    </v-card>

    <DatasetForm ref="datasetForm" @refresh="getDatasetDetail" />
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { computed, onMounted, reactive, ref, watch } from 'vue';

  import { Dataset } from '../../api/dataset';
  import { usePreCheck, useQueueCheck } from '../../hooks/precheck';
  import { useI18n as commonI18n } from '../components/i18n';
  import ClientList from '../components/SetDetail/ClientList/index.vue';
  import Data from '../components/SetDetail/Data/index.vue';
  import DataTransfer from '../components/SetDetail/DataTransfer.vue';
  import FileManager from '../components/SetDetail/FileManager/index.vue';
  import ResourceInfo from '../components/SetDetail/ResourceInfo.vue';
  import Setting from '../components/SetDetail/Setting.vue';
  import Task from '../components/SetDetail/Task/index.vue';
  import DatasetForm from './components/DatasetForm/index.vue';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const routeParams = useParams();
  const store = useStore();
  const router = useRouter();
  const query = useQuery();
  const commonI18nLocal = commonI18n();

  const tabMap = {
    info: 0,
    file: 1,
    client: 2,
    data: 3,
    transfer: 4,
    setting: 5,
    task: 6,
  };
  const tab = ref(tabMap[query.value.tab] || 0);
  const tabItems = computed(() => {
    let item: any[] = [
      { text: i18nLocal.t('tab.base_info'), value: ResourceInfo, tab: 'info' },
      { text: i18nLocal.t('tab.file_manager'), value: FileManager, tab: 'file' },
      { text: i18nLocal.t('tab.client'), value: ClientList, tab: 'client' },
    ];
    if (dataset.value.creator === store.state.User.Username) {
      item = item.concat([
        { text: i18nLocal.t('tab.data'), value: Data, tab: 'data' },
        { text: i18nLocal.t('tab.transfer'), value: DataTransfer, tab: 'transfer' },
        { text: i18nLocal.t('tab.setting'), value: Setting, tab: 'setting' },
        { text: i18nLocal.t('tab.task'), value: Task, tab: 'task' },
      ] as any);
    }

    return item;
  });
  watch(
    () => tab.value,
    () => {
      router.push({
        params: { ...routeParams.value },
        query: {
          ...query.value,
          tab: tabItems.value[tab.value]?.tab,
          dir: void 0,
        },
      });
    },
  );

  const k = ref<string>(randomString(6));
  const tabChanged = () => {
    if (store.state.InUpload) {
      if (window.confirm(commonI18nLocal.t('tip.refresh_tip').toString())) {
        store.commit('SET_IN_UPLOAD', false);
      } else {
        tab.value = 1;
        k.value = randomString(6);
      }
    }
  };

  const state = reactive({
    noprocessing: false,
  });

  const dataset = ref<Dataset>(new Dataset());
  const getDatasetDetail = async () => {
    dataset.value = await new Dataset({
      name: routeParams.value.name,
      region: store.getters.Region().RegionName,
      tenant: store.getters.Tenant().TenantName,
    }).getDataset({ noprocessing: state.noprocessing });
  };

  const inited = computed(() => {
    const _default = dataset.value.downloaders.find((d) => {
      return (
        d.kind === 'Default' || d.kind === 'Git' || d.kind === 'HuggingFace' || d.kind === 'URI' || d.kind === 'ModelX'
      );
    });
    return _default?.phase === 'Succeeded';
  });

  onMounted(async () => {
    if (!usePreCheck() || !useQueueCheck()) return;
    getDatasetDetail();
  });

  const removeDataset = (): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('resource.dataset')]),
      content: {
        text: `${i18n.t('operate.delete_c', [i18nLocal.t('resource.dataset')])} ${dataset.value.name}`,
        type: 'delete',
        name: dataset.value.name,
      },
      param: {},
      doFunc: async () => {
        if (dataset.value.name.length > 0) {
          await new Dataset(dataset.value).deleteDataset();
          router.push({ name: 'pai-dataset' });
        }
      },
    });
  };

  const datasetForm = ref<any>(void 0);
  const editDataset = (): void => {
    datasetForm.value.init(dataset.value);
    datasetForm.value.open();
  };
</script>

<style lang="scss" scoped>
  .inited {
    height: calc(100vh - 100px);
  }
</style>
