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
    icon="mdi-box-shadow"
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('resource.self')])
        : i18n.t('operate.add_c', [i18nLocal.t('resource.self')])
    "
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <v-flex :class="state.overlay ? 'kubegems__overlay' : ''" />
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('resource.self')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-text-field
                v-model="obj.name"
                :label="i18nLocal.t('tip.image_name')"
                :readonly="state.edit"
                required
                :rules="objRules.name"
              />
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                v-model="obj.for"
                color="primary"
                hide-selected
                :items="forItems"
                :label="i18nLocal.t('tip.for')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.for"
              >
                <template #item="{ item }">
                  {{ item.text }}
                </template>
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                v-model="obj.description"
                auto-grow
                :label="i18nLocal.t('tip.image_desc')"
                required
                :rules="objRules.description"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="obj.image"
                :label="i18nLocal.t('tip.image_address')"
                required
                :rules="objRules.image"
              />
            </v-col>
            <v-col cols="6">
              <v-switch v-model="obj.public" :label="i18nLocal.t('tip.open')" />
            </v-col>
          </v-row>
        </v-card-text>
        <BaseSubTitle :title="i18nLocal.t('tip.model_info')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-autocomplete
                v-model="obj.framework"
                color="primary"
                hide-selected
                :items="frameworkItems"
                :label="i18nLocal.t('tip.framework')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.framework"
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
            <!-- <v-col cols="6">
              <v-autocomplete
                color="primary"
                hide-selected
                :label="i18nLocal.t('tip.python_version')"
                :no-data-text="i18n.t('data.no_data')"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col> -->
          </v-row>
        </v-card-text>

        <template v-if="obj.for === 'modeling'">
          <BaseSubTitle :title="i18nLocal.t('tip.port_conf')" />
          <v-card-text class="pa-2">
            <v-row class="mt-0">
              <v-col cols="12">
                <Port v-model="obj.config.ports" width="960px" @overlay="changeOverlayState" />
              </v-col>
            </v-row>
          </v-card-text>
        </template>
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
  import { name, required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Image } from '../../../api/image';
  import Port from '../../components/Port.vue';
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
    overlay: false,
  });

  const frameworkItems = [
    { text: 'pytorch', value: 'pytorch', icon: 'pytorch' },
    { text: 'tensorflow', value: 'tensorflow', icon: 'tensorflow' },
    { text: 'caffe', value: 'caffe', icon: 'caffe' },
    { text: 'keras', value: 'keras', icon: 'keras' },
    { text: i18nLocal.t('tip.common'), value: 'generic', icon: 'mdi:widgets' },
  ];

  const forItems = [
    { text: i18nLocal.t('tip.common'), value: '' },
    { text: i18nLocal.t('tip.training'), value: 'training' },
    { text: i18nLocal.t('tip.modeling'), value: 'modeling' },
  ];

  const obj = ref<Image>(new Image());
  const objRules = {
    name: [required, name],
    description: [],
    image: [
      required,
      (v) =>
        !v || !!new RegExp('^[-\\._a-zA-Z0-9/]+:?[-_a-zA-Z0-9\\.]+$').test(v) || i18nLocal.t('ruler.image_address'),
    ],
    framework: [required],
    for: [],
  };

  const open = (): void => {
    state.dialog = true;
  };
  const init = async (item: Image): Promise<void> => {
    obj.value = await new Image(item).getImage();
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
      if (state.edit) {
        await new Image(obj.value).updateImage();
      } else {
        await new Image(obj.value).addImage();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    state.edit = false;
    form.value.resetValidation();
    obj.value = new Image();
  };

  const changeOverlayState = (_overlay): void => {
    state.overlay = _overlay;
  };
</script>
