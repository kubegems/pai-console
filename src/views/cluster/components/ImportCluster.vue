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
    icon="mdi-import"
    :title="i18nLocal.t('operate.import_c', [i18n.t('resource.cluster')])"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18n.t('resource.cluster')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model.trim="obj.name" :label="i18nLocal.t('tip.name')" required :rules="objRules.name" />
            </v-col>
            <v-col cols="12">
              <v-autocomplete
                v-model="obj.clusterName"
                color="primary"
                hide-selected
                :items="clusterItems"
                :label="i18nLocal.t('tip.cluster')"
                :no-data-text="i18n.t('data.no_data')"
                :readonly="state.edit"
                :rules="objRules.clusterName"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="obj.description"
                auto-grow
                :label="i18nLocal.t('tip.desc')"
                required
                :rules="objRules.description"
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
  import { useClusterList } from '@kubegems/api/hooks/cluster';
  import { Cluster } from '@kubegems/api/typed/cluster';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Region } from '../../../api/region';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const obj = ref<Region>(new Region());
  const objRules = {
    name: [required, (v) => (v && v.length > 3) || i18nLocal.t('ruler.lt_length', [3])],
    description: [required, (v) => (v && v.length > 6) || i18nLocal.t('ruler.lt_length', [6])],
    clusterName: [required],
  };

  const clusterItems = ref<{ text: string; value: string }[]>([]);
  const open = async (): Promise<void> => {
    state.dialog = true;
    const data = await useClusterList(new Cluster());
    clusterItems.value = data.map((d) => {
      return { text: d.ClusterName, value: d.ClusterName };
    });
  };
  const init = async (item: Region): Promise<void> => {
    state.edit = true;
    obj.value = await new Region(item).getRegion();
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      await new Region(obj.value).addRegion();
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    state.edit = false;
    obj.value = new Region();
  };
</script>
