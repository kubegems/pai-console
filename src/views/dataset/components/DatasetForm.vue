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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-database"
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('resource.dataset')])
        : i18nLocal.t('operate.create_c', [i18nLocal.t('resource.dataset')])
    "
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.dataset_source')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col v-for="item in datasetItems" :key="item.value" cols="6">
              <v-hover #default="{ hover }">
                <v-card class="kubegems__pointer dataset dataset__pos" :elevation="hover ? 2 : 0" flat>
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
                    <v-flex class="dataset__watermark-bg" />
                    <v-flex class="dataset__watermark font-weight-medium"> {{ i18nLocal.t('tip.now_select') }} </v-flex>
                  </template>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>
        </v-card-text>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('resource.dataset')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-text-field
                v-model.trim="obj.name"
                :label="i18nLocal.t('tip.dataset_name')"
                :readonly="state.edit"
                required
                :rules="objRules.name"
              />
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                v-model="dataType"
                color="primary"
                hide-selected
                :items="datasetTypeItems"
                :label="i18nLocal.t('tip.dataset_type')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.dataType"
              >
                <template #item="{ item }">
                  <BaseLogo
                    class="mr-2"
                    :color="store.state.ThemeColor"
                    :icon-name="item.icon"
                    :ml="0"
                    :mt="1"
                    :width="20"
                  />
                  {{ item.text }}
                </template>
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="obj.description"
                auto-grow
                :label="i18nLocal.t('tip.dataset_desc')"
                required
                :rules="objRules.description"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="targetPath"
                :label="i18nLocal.t('tip.dataset_mount')"
                required
                :rules="objRules.targetPath"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_DATASET_CATALOG_KEY, PAI_SET_MOUNT_PATH_KEY } from '@kubegems/libs/constants/label';
  import { reactive, ref } from 'vue';

  import { Dataset } from '../../../api/dataset';
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const dataType = ref('');
  const datasetTypeItems = [
    { text: i18nLocal.t('tab.text'), value: 'text', icon: 'text' },
    { text: i18nLocal.t('tab.img'), value: 'image', icon: 'image' },
    { text: i18nLocal.t('tab.audio'), value: 'audio', icon: 'audio' },
    { text: i18nLocal.t('tab.video'), value: 'video', icon: 'video' },
    { text: i18nLocal.t('tab.common'), value: 'generic', icon: 'mdi:database' },
  ];

  const datasetItems = [
    { text: i18nLocal.t('tip.self_dataset'), value: 'self', icon: 'mdi-archive' },
    // { text: i18nLocal.t('tip.opensource_dataset'), value: 'opensource', icon: 'mdi-folder-open' },
  ];

  // const capacity = ref<number>(void 0);
  const obj = ref<Dataset>(new Dataset());
  const objRules = {
    name: [required, (v) => (v && v.length > 3) || i18nLocal.t('ruler.lt_length', [3])],
    description: [],
    dataType: [required],
    targetPath: [required, (v) => new RegExp('^/').test(v) || i18nLocal.t('ruler.abs_path')],
  };

  const targetPath = ref('/datas/datasets');

  const open = (): void => {
    state.dialog = true;
  };
  const init = async (item: Dataset): Promise<void> => {
    state.edit = true;
    obj.value = await new Dataset(item).getDataset();
    // capacity.value = parseFloat(obj.value.config.capacity.replace('Gi', ''));
    targetPath.value = obj.value.annotations?.[PAI_SET_MOUNT_PATH_KEY];
    dataType.value = obj.value.labels?.[PAI_DATASET_CATALOG_KEY];
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      obj.value.tenant = store.getters.Tenant().TenantName;
      obj.value.region = store.getters.Region().RegionName;
      // obj.value.config.capacity = `${capacity.value}Gi`;
      obj.value.labels = Object.assign(obj.value.labels, {
        [PAI_DATASET_CATALOG_KEY]: dataType.value,
      });
      obj.value.annotations = Object.assign(obj.value.annotations || {}, {
        [PAI_SET_MOUNT_PATH_KEY]: targetPath.value,
      });
      if (state.edit) {
        await new Dataset(obj.value).updateDataset();
      } else {
        await new Dataset(obj.value).addDataset();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    state.edit = false;
    form.value.resetValidation();
    obj.value = new Dataset();
    // capacity.value = 0;
    targetPath.value = '/datas/datasets';
  };
</script>

<style lang="scss" scoped>
  .dataset {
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
</style>
