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
    icon="mdi-expansion-card"
    :title="i18n.t('operate.add_c', [i18nLocal.t('resource.spec')])"
    :width="800"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.instance_spec')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col v-for="item in specTypeItems" :key="item.value" cols="4">
              <v-hover #default="{ hover }">
                <v-card
                  class="kubegems__pointer instance instance__pos"
                  :elevation="hover ? 2 : 0"
                  flat
                  @click="selcetSpecType(item)"
                >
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
                  <template v-if="specTypes.indexOf(item.value) > -1">
                    <v-flex class="instance__watermark-bg" />
                    <v-flex class="instance__watermark font-weight-medium">
                      {{ i18nLocal.t('tip.now_select') }}
                    </v-flex>
                  </template>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>
        </v-card-text>
        <BaseSubTitle :title="i18nLocal.t('tip.power_conf')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.gpu_type')"
                :no-data-text="i18n.t('data.no_data')"
              >
                <template #selection="{ item, disabled }">
                  <v-chip color="primary" :disabled="disabled" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.gpu_core')"
                :no-data-text="i18n.t('data.no_data')"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.cpu_type')"
                :no-data-text="i18n.t('data.no_data')"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.cpu_core')"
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
        <BaseSubTitle :title="i18nLocal.t('tip.instance_info_conf')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('tip.name')" required />
            </v-col>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('tip.power')" required />
            </v-col>
            <v-col cols="4">
              <v-text-field :label="i18nLocal.t('tip.price')" required />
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
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Instance } from '../../../api/instance';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const specTypeItems = [
    { text: i18nLocal.t('tip.single'), value: 'single', icon: 'mdi-numeric-1-box' },
    { text: i18nLocal.t('tip.single_more'), value: 'single_more', icon: 'mdi-cards' },
    { text: i18nLocal.t('tip.multi'), value: 'multi', icon: 'mdi-animation' },
  ];
  const specTypes = ref([]);
  const selcetSpecType = (item: any): void => {
    const index = specTypes.value.indexOf(item.value);
    if (index > -1) {
      specTypes.value.splice(index, 1);
    } else {
      specTypes.value.push(item.value);
    }
    console.log(specTypes.value);
  };

  const obj = ref<Instance>(new Instance());
  const objRules = {};

  const open = (): void => {
    state.dialog = true;
  };
  const init = async (item: Instance): Promise<void> => {
    obj.value = await new Instance(item).getInstance();
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      obj.value.region = store.getters.Region().RegionName;
      if (state.edit) {
        await new Instance(obj.value).updateInstance();
      } else {
        await new Instance(obj.value).addInstance();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    state.edit = false;
    form.value.resetValidation();
    obj.value = new Instance();
  };
</script>

<style lang="scss" scoped>
  .instance {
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
      top: -42px;
      right: -65px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 7px;
      right: 3px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }
</style>
