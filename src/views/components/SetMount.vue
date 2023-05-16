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
  <v-menu
    v-model="state.menu"
    bottom
    :close-on-click="false"
    :close-on-content-click="false"
    left
    min-width="1160px"
    nudge-right="12"
    nudge-top="20"
    offset-y
    origin="top center"
    transition="scale-transition"
  >
    <template #activator="on">
      <v-row class="mt-0">
        <template v-for="(item, index) in objCopy">
          <v-col v-if="item.name" :key="index" cols="4">
            <v-hover #default="{ hover }">
              <v-card
                class="kubegems__pointer volume volume__pos"
                :elevation="hover ? 2 : 0"
                flat
                v-on="on"
                @click.stop="edit(item, index)"
              >
                <v-list-item three-line>
                  <v-list-item-content>
                    <v-list-item-title class="text-body-2 kubegems__pointer">
                      <v-icon color="primary" left>{{ icon[item.kind] }}</v-icon>
                      {{ item.name }}
                    </v-list-item-title>
                    <v-list-item-subtitle>
                      <span class="text-body-2"> {{ item.targetPath }} </span>
                    </v-list-item-subtitle>
                  </v-list-item-content>
                  <v-btn
                    v-if="index >= 3"
                    class="mr-4"
                    color="error"
                    dark
                    fab
                    right
                    text
                    x-small
                    @click.stop="remove(index)"
                  >
                    <v-icon>mdi-delete</v-icon>
                  </v-btn>
                </v-list-item>
                <v-flex class="volume__watermark-bg" />
                <v-flex class="volume__watermark font-weight-medium"> {{ i18nLocal.t(`tip.${item.kind}`) }} </v-flex>
              </v-card>
            </v-hover>
          </v-col>
        </template>
      </v-row>
      <v-flex class="grey lighten-4 rounded mt-3">
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-subtitle class="text-body-2 py-0 text-center">
              <v-btn color="primary" text @click="open">
                <v-icon left small> mdi-swap-horizontal </v-icon>
                {{
                  !mounted
                    ? i18nLocal.t('operate.another_mount_c', [i18nLocal.t('tip.volume')])
                    : i18nLocal.t('operate.mount_c', [i18nLocal.t('tip.volume')])
                }}
              </v-btn>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-flex>
    </template>
    <v-card>
      <v-card-text class="pa-2 py-3">
        <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
          <BaseSubTitle :title="i18nLocal.t('tip.data_conf')" />
          <div v-if="!state.append && !state.edit" class="px-2">
            <v-row class="mt-0" :style="{ width: '1130px' }">
              <v-col class="pb-0" cols="4">
                <v-autocomplete
                  v-model="obj[0].name"
                  color="primary"
                  hide-selected
                  :items="datasetItems"
                  :label="i18nLocal.t('tip.dataset')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.dataset"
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
                  v-model="obj[0].targetPath"
                  :label="i18nLocal.t('tip.mount')"
                  required
                  :rules="objRules.datasetMount"
                />
              </v-col>

              <v-col class="pb-0" cols="4">
                <v-autocomplete
                  v-model="obj[1].name"
                  color="primary"
                  hide-selected
                  :items="modelsetItems"
                  :label="i18nLocal.t('tip.modelset')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.modelset"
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
                  v-model="obj[1].targetPath"
                  :label="i18nLocal.t('tip.mount')"
                  required
                  :rules="objRules.modelsetMount"
                />
              </v-col>

              <v-col class="pb-0" cols="4">
                <v-autocomplete
                  v-model="obj[2].name"
                  color="primary"
                  hide-selected
                  :items="codesetItems"
                  :label="i18nLocal.t('tip.codeset')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.codeset"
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
                  v-model="obj[2].targetPath"
                  :label="i18nLocal.t('tip.mount')"
                  required
                  :rules="objRules.codesetMount"
                />
              </v-col>
            </v-row>
          </div>
          <div v-else class="px-2">
            <v-row class="mt-0" :style="{ width: '1130px' }">
              <v-col class="pb-0" cols="6">
                <v-autocomplete
                  v-model="set.kind"
                  color="primary"
                  hide-selected
                  :items="kindItems"
                  :label="i18nLocal.t('tip.kind')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="setRules.kind"
                >
                  <template #selection="{ item }">
                    <v-chip color="primary" small>
                      {{ item.text }}
                    </v-chip>
                  </template>
                </v-autocomplete>
              </v-col>
              <v-col class="pb-0" cols="6">
                <v-autocomplete
                  v-model="set.name"
                  color="primary"
                  hide-selected
                  :items="setItems"
                  :label="i18nLocal.t('tip.name')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="setRules.name"
                >
                  <template #selection="{ item }">
                    <v-chip color="primary" small>
                      {{ item.text }}
                    </v-chip>
                  </template>
                </v-autocomplete>
              </v-col>
              <v-col class="pb-0" cols="12">
                <v-text-field
                  v-model="set.targetPath"
                  :label="i18nLocal.t('tip.mount')"
                  required
                  :rules="setRules.mount"
                />
              </v-col>
            </v-row>
          </div>
        </v-form>
      </v-card-text>
      <v-card-title class="pa-0">
        <v-spacer />
        <v-btn class="mr-2 mb-2" color="error" dark right small text @click="close">
          {{ i18n.t('operate.close') }}
        </v-btn>
        <v-btn class="mr-2 mb-2" color="primary" dark right small text @click="mountSet">
          {{ i18n.t('operate.confirm') }}
        </v-btn>
      </v-card-title>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import { convertResponse2List } from '@kubegems/api/utils';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { ComputedRef, computed, onMounted, reactive, ref, watch } from 'vue';

  import { Codeset } from '../../api/codeset';
  import { Dataset } from '../../api/dataset';
  import { MountSet } from '../../api/job';
  import { Modelset } from '../../api/modelset';
  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const props = withDefaults(
    defineProps<{
      value: MountSet[];
    }>(),
    {
      value: void 0,
    },
  );

  const state = reactive({
    menu: false,
    valid: false,
    append: false,
    edit: false,
    index: -1,
  });

  const icon = {
    modelset: 'mdi-package-variant',
    codeset: 'mdi-code-json',
    dataset: 'mdi-database',
  };

  const edit = (item: MountSet, index: number) => {
    state.append = true;
    state.edit = true;
    set.value = deepCopy(item);
    state.menu = true;
    state.index = index;
  };

  const open = (): void => {
    state.menu = true;
    if (!mounted.value) {
      form.value.resetValidation();
      state.append = true;
    }
  };

  const kindItems = [
    { text: i18nLocal.t('tip.modelset'), value: 'modelset' },
    { text: i18nLocal.t('tip.codeset'), value: 'codeset' },
    { text: i18nLocal.t('tip.dataset'), value: 'dataset' },
  ];
  const set = ref<MountSet>(new MountSet());
  const setRules = {
    kind: [required],
    name: [required],
    mount: [required, (v: string) => v?.startsWith('/') || i18nLocal.t('tip.mount_path')],
  };
  const setItems = computed(() => {
    if (set.value.kind === 'modelset') return modelsetItems.value;
    if (set.value.kind === 'codeset') return codesetItems.value;
    if (set.value.kind === 'dataset') return datasetItems.value;
    return [];
  });
  const remove = (index: number) => {
    obj.value.splice(index, 1);
  };

  const obj = ref<MountSet[]>([]);
  const objCopy = ref<MountSet[]>([]);
  const objRules = computed(() => {
    return {
      dataset: [required],
      datasetMount: [
        (v: string) => !obj.value[0].name || (obj.value[0].name && v?.startsWith('/')) || i18nLocal.t('tip.mount_path'),
      ],
      modelset: [required],
      modelsetMount: [
        (v: string) => !obj.value[1].name || (obj.value[1].name && v?.startsWith('/')) || i18nLocal.t('tip.mount_path'),
      ],
      codeset: [required],
      codesetMount: [
        (v: string) => !obj.value[2].name || (obj.value[2].name && v?.startsWith('/')) || i18nLocal.t('tip.mount_path'),
      ],
    };
  });

  const mounted: ComputedRef<boolean> = computed(() => {
    return !objCopy.value.some((v) => {
      return Boolean(v.targetPath);
    });
  });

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

  onMounted(() => {
    getDataSetItems();
    getModelSetItems();
    getCodeSetItems();
  });

  const form = ref(null);
  const emit = defineEmits(['input', 'change']);
  const mountSet = (): void => {
    if (form.value.validate(true)) {
      if (state.append && !state.edit) {
        obj.value.push(deepCopy(set.value));
      }
      if (state.edit) {
        obj.value.splice(state.index, 1, deepCopy(set.value));
      }
      objCopy.value = deepCopy(obj.value);
      emit('input', obj.value);
      emit('change', obj.value);
      close();
    }
  };

  const close = (): void => {
    state.menu = false;
    state.append = false;
    state.edit = false;
    state.index = -1;
    set.value = new MountSet();
    obj.value = deepCopy(props.value);
    form.value.resetValidation();
  };

  watch(
    () => props.value,
    (newValue) => {
      if (newValue) {
        obj.value = deepCopy(newValue);
        objCopy.value = deepCopy(newValue);
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>

<style lang="scss" scoped>
  .volume {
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
      top: 9px;
      right: 0;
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
