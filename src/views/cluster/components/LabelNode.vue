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
    icon="mdi-label"
    :title="i18nLocal.t('operate.label_compute')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('operate.label_compute')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-autocomplete
                v-model="role"
                color="primary"
                hide-selected
                :items="labelItems"
                :label="i18nLocal.t('tip.role')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.role"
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
  import { Node } from '@kubegems/api/typed/node';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { NodeSummary, Region } from '../../../api/region';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const obj = ref<Node>(void 0);
  const objRules = {
    role: [required],
  };

  const role = ref('nil');
  const labelItems = [
    {
      text: i18nLocal.t('tip.compute'),
      value: 'pai.kubegems.io/node-role.compute',
    },
    {
      text: i18nLocal.t('tip.controller'),
      value: 'pai.kubegems.io/node-role.manager',
    },
    {
      text: i18nLocal.t('tip.app'),
      value: 'pai.kubegems.io/node-role.app',
    },
    {
      text: i18nLocal.t('tip.data'),
      value: 'pai.kubegems.io/node-role.storage',
    },
    {
      text: i18nLocal.t('tip.no_role'),
      value: 'nil',
    },
  ];

  const open = async (): Promise<void> => {
    state.dialog = true;
  };
  const region = ref(void 0);
  const init = async (item: NodeSummary, reg: Region): Promise<void> => {
    region.value = reg;
    obj.value = await new Node({ metadata: { name: item.name } }).getNode(region.value.clusterName);
    role.value =
      labelItems.find((item) => {
        return obj.value.metadata.labels?.[item.value] === 'true';
      })?.value || 'nil';
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      if (role.value !== 'nil') {
        obj.value.metadata.labels[role.value] = 'true';
      }
      labelItems.map((item) => {
        if (item.value !== role.value) delete obj.value.metadata.labels?.[item.value];
      });
      await new Node(obj.value).metaNode(region.value.clusterName);
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    obj.value = void 0;
    role.value = 'nil';
  };
</script>
