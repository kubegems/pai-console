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
    icon="mdi-chart-ppf"
    :title="i18nLocal.t('operate.visual')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('operate.visual')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-autocomplete
                v-model="mountVolume"
                color="primary"
                hide-selected
                :items="mountItems"
                :label="i18nLocal.t('tip.volume')"
                :no-data-text="i18n.t('data.no_data')"
                @change="mountVolumeChanged"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.tensorboard.logdir"
                :label="i18nLocal.t('tip.logdir')"
                required
                :rules="objRules.logdir"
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
  import { reactive, ref } from 'vue';

  import { Job } from '../../../../api/job';
  import { VisualConfig } from '../../../../api/visualconfig';
  import { useI18n } from '../../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const obj = ref<VisualConfig>(new VisualConfig());
  const objRules = {
    logdir: [required],
  };

  const open = async (job?: Job): Promise<void> => {
    await getMountList(job);
    if (!state.edit) {
      obj.value.job = job.name;
    }
    state.dialog = true;
  };
  const init = async (item: VisualConfig): Promise<void> => {
    state.edit = true;
    obj.value = await new VisualConfig({
      ...item,
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
    }).getVisualConfig();
    mountVolume.value = obj.value.name;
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
      if (state.edit) {
        await new VisualConfig(obj.value).updateVisualConfig();
      } else {
        await new VisualConfig(obj.value).addVisualConfig();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    state.edit = false;
    obj.value = new VisualConfig();
    mountVolume.value = '';
  };

  const mountItems = ref([]);
  const getMountList = async (job: Job): Promise<void> => {
    const data = await new Job(job).getMountListInJob();
    const [role] = data.roles;
    if (role && role.mounts) {
      mountItems.value = role.mounts.map((item) => ({
        text: item.fullName,
        value: item.name,
        obj: item,
      }));
    }
  };

  const mountVolume = ref<string>('');
  const mountVolumeChanged = (): void => {
    const _item = mountItems.value.find((m) => {
      return m.value === mountVolume.value;
    });
    if (_item) {
      obj.value.name = _item.obj.name;
      obj.value.pvc = {
        name: _item.obj.fullName,
        mountPath: _item.obj.targetPath,
      };
    }
  };
</script>
