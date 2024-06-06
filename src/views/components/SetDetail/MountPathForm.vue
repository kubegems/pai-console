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
    icon="mdi-window-maximize"
    :title="i18n.t('operate.update_c', [i18nLocal.t('tip.mount')])"
    :width="800"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.mount')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col>
              <v-text-field
                v-model.trim="targetPath"
                :label="i18nLocal.t('tip.mount')"
                required
                :rules="objRules.targetPath"
                @keyup="inputTargetPath"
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
  import { PAI_SET_MOUNT_PATH_KEY } from '@kubegems/libs/constants/label';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { SetBase } from '../../../api/base';
  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Workspace } from '../../../api/workspace';
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const store = useStore();
  const i18n = useGlobalI18n();

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
      kind?: string;
    }>(),
    {
      set: void 0,
      kind: 'dataset',
    },
  );

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const open = () => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });

  const obj = ref<any>(new SetBase());
  const targetPath = ref(`/datas/${props.kind}s`);
  const inputTargetPath = (): void => {
    obj.value.annotations = Object.assign(obj.value.annotations || {}, {
      [PAI_SET_MOUNT_PATH_KEY]: targetPath.value,
    });
  };
  const objRules = {
    targetPath: [required, (v) => new RegExp('^/').test(v) || i18nLocal.t('ruler.abs_path')],
  };

  watch(
    () => props.set,
    (newVal) => {
      if (newVal && newVal.name) {
        inputTargetPath();
        targetPath.value = newVal.annotations?.[PAI_SET_MOUNT_PATH_KEY] || `/datas/${props.kind}s`;
        obj.value = deepCopy(newVal);
      }
    },
    { deep: true, immediate: true },
  );

  const reset = () => {
    state.dialog = false;
    form.value.resetValidation();
  };

  const emit = defineEmits(['refresh']);
  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      if (props.kind === 'dataset') {
        await new Dataset(obj.value).updateDataset();
      } else if (props.kind === 'modelset') {
        await new Modelset(obj.value).updateModelset();
      } else if (props.kind === 'workspace') {
        await new Workspace(obj.value).updateWorkspace();
      }
      reset();
      emit('refresh');
    }
  };
</script>
