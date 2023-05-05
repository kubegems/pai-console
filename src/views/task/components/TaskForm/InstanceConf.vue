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
  <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
    <BaseSubTitle :title="i18nLocal.t('tip.instance_conf')" />

    <v-tabs v-model="tab" class="px-2 rounded-t mt-2 mb-3" height="28" @change="sss">
      <v-tab v-for="(item, index) in tabItems" :key="item.value">
        {{ item.text }}
        <v-icon v-if="index > 0" right small @click="removeRole(index)">mdi-close-circle</v-icon>
      </v-tab>

      <v-btn class="ml-2" color="primary" depressed icon small @click="copyFromTask1">
        <v-icon>mdi-plus-circle</v-icon>
      </v-btn>
    </v-tabs>
    <v-divider class="mx-2" />

    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="obj.config.roles[tab].name"
            :label="i18nLocal.t('tip.name')"
            required
            :rules="roleItemsRules[tab].name"
            @input="inputName"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="obj.config.roles[tab].replicas"
            :label="i18nLocal.t('tip.instance_count')"
            required
            :rules="roleItemsRules[tab].replicas"
            type="number"
          />
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.spec')" />
    <v-card-text class="pa-2">
      <SpecTable />
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.image_conf')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col v-for="item in imageSourceItems" :key="item.value" cols="6">
          <v-hover #default="{ hover }">
            <v-card class="kubegems__pointer image image__pos" :elevation="hover ? 2 : 0" flat>
              <v-list-item three-line>
                <v-list-item-content>
                  <v-list-item-title class="text-body-2 kubegems__pointer">
                    <v-icon color="primary" left>{{ item.icon }}</v-icon>
                    {{ item.text }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <span class="text-body-2"> {{ i18nLocal.t(`tip.${item.value}_desc`) }} </span>
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              <template v-if="item.value === 'self'">
                <v-flex class="image__watermark-bg" />
                <v-flex class="image__watermark font-weight-medium"> {{ i18nLocal.t('tip.now_select') }} </v-flex>
              </template>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="4">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.framework')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="8">
          <v-autocomplete
            color="primary"
            hide-selected
            :label="i18nLocal.t('tip.version')"
            :no-data-text="i18n.t('data.no_data')"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.data_conf')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col class="pb-0" cols="4">
          <v-autocomplete
            v-model="obj.config.roles[tab].volumeMountSets[0].name"
            color="primary"
            hide-selected
            :items="datasetItems"
            :label="i18nLocal.t('tip.dataset')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="roleItemsRules[tab].dataset"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col class="pb-0" cols="8">
          <v-text-field
            v-model="obj.config.roles[tab].volumeMountSets[0].targetPath"
            :label="i18nLocal.t('tip.mount')"
            required
            :rules="roleItemsRules[tab].datasetMount"
          />
        </v-col>

        <v-col class="pb-0" cols="4">
          <v-autocomplete
            v-model="obj.config.roles[tab].volumeMountSets[1].name"
            color="primary"
            hide-selected
            :items="modelsetItems"
            :label="i18nLocal.t('tip.codeset')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="roleItemsRules[tab].modelset"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col class="pb-0" cols="8">
          <v-text-field
            v-model="obj.config.roles[tab].volumeMountSets[1].targetPath"
            :label="i18nLocal.t('tip.mount')"
            required
            :rules="roleItemsRules[tab].modelsetMount"
          />
        </v-col>

        <v-col class="pb-0" cols="4">
          <v-autocomplete
            v-model="obj.config.roles[tab].volumeMountSets[2].name"
            color="primary"
            hide-selected
            :items="codesetItems"
            :label="i18nLocal.t('tip.model')"
            :no-data-text="i18n.t('data.no_data')"
            :rules="roleItemsRules[tab].codeset"
          >
            <template #selection="{ item }">
              <v-chip color="primary" small>
                {{ item.text }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col class="pb-0" cols="8">
          <v-text-field
            v-model="obj.config.roles[tab].volumeMountSets[2].targetPath"
            :label="i18nLocal.t('tip.mount')"
            required
            :rules="roleItemsRules[tab].codesetMount"
          />
        </v-col>
      </v-row>
    </v-card-text>

    <BaseSubTitle :title="i18nLocal.t('tip.command')" />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="12">
          <Command v-model="obj.config.roles[tab].command" />
        </v-col>
      </v-row>
    </v-card-text>
  </v-form>
</template>

<script lang="ts" setup>
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { onMounted, reactive, ref } from 'vue';

  import { Codeset } from '../../../../api/codeset';
  import { Dataset } from '../../../../api/dataset';
  import { Image } from '../../../../api/image';
  import { Job, Role } from '../../../../api/job';
  import { Modelset } from '../../../../api/modelset';
  import Command from '../../../components/Command.vue';
  import SpecTable from '../../../components/SpecTable.vue';
  import { useI18n } from '../../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: undefined,
    },
  );

  const state = reactive({
    valid: false,
  });

  const tab = ref(0);
  const tabItems = ref([{ text: 'master', value: 'master' }]);

  const imageSourceItems = [
    { text: i18nLocal.t('tip.self_image'), value: 'self', icon: 'mdi-archive' },
    // { text: i18nLocal.t('tip.opensource_image'), value: 'opensource', icon: 'mdi-folder-open' },
  ];

  const obj = ref(props.job);

  const roleRule = {
    name: [required],
    replicas: [required],
    dataset: [required],
    datasetMount: [required],
    modelset: [required],
    modelsetMount: [required],
    codeset: [required],
    codesetMount: [required],
  };
  const roleItemsRules = ref([roleRule]);

  const inputName = (): void => {
    tabItems.value[tab.value] = {
      text: obj.value.config.roles[tab.value].name,
      value: obj.value.config.roles[tab.value].name,
    };
  };

  const form = ref(null);
  const validate = (): boolean => {
    return form.value.validate();
  };

  const reset = (): void => {
    form.value.resetValidation();
  };

  defineExpose({
    validate,
    reset,
  });

  const sss = () => {
    console.log(obj.value.config.roles);
  };

  const copyFromTask1 = (): void => {
    obj.value.config.roles.push(new Role(deepCopy(obj.value.config.roles[0])));
    obj.value.config.roles[obj.value.config.roles.length - 1].name = `worker${obj.value.config.roles.length - 1}`;
    roleItemsRules.value.push(deepCopy(roleRule));
    tabItems.value.push({
      text: `worker${obj.value.config.roles.length - 1}`,
      value: `worker${obj.value.config.roles.length - 1}`,
    });
  };

  const removeRole = (index: number): void => {
    if (index === tab.value) tab.value = 0;
    obj.value.config.roles.splice(index, 1);
    tabItems.value.splice(index, 1);
    roleItemsRules.value.splice(index, 1);
  };

  const datasetItems = ref([]);
  const getDataSetItems = async (): Promise<void> => {
    const data = await new Dataset({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getDatasetList({ page: 1, size: 1000 });
    datasetItems.value = convertResponse2List(data).map((d) => {
      return { text: d.name, value: d.name };
    });
  };

  const modelsetItems = ref([]);
  const getModelSetItems = async (): Promise<void> => {
    const data = await new Modelset({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getModelsetList({ page: 1, size: 1000 });
    modelsetItems.value = convertResponse2List(data).map((d) => {
      return { text: d.name, value: d.name };
    });
  };

  const codesetItems = ref([]);
  const getCodeSetItems = async (): Promise<void> => {
    const data = await new Codeset({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getCodesetList({ page: 1, size: 1000 });
    codesetItems.value = convertResponse2List(data).map((d) => {
      return { text: d.name, value: d.name };
    });
  };

  const imageItems = ref([]);
  const getImageItems = async (): Promise<void> => {
    const data = await new Image({
      tenant: store.getters.Tenant().TenantName,
    }).getImageList({ page: 1, size: 1000 });
    imageItems.value = convertResponse2List(data).map((d) => {
      return { text: d.name, value: d.name };
    });
  };

  onMounted(() => {
    getImageItems();
    getDataSetItems();
    getModelSetItems();
    getCodeSetItems();
  });
</script>

<style lang="scss" scoped>
  .image {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 100px;
      height: 90px;
      transform: rotate(47deg);
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 10px;
      right: -4px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }

  .v-list--three-line .v-list-item,
  .v-list-item--three-line {
    min-height: 48px;
  }
</style>
