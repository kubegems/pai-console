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
    :title="i18nLocal.t('table.capability')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.max_resource')])" />

        <v-card-text class="pa-2">
          <v-switch v-model="noLimit" color="primary" hide-details :label="i18nLocal.t('tip.no_limit')" />
          <v-row v-if="!noLimit">
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.capability.cpu"
                :label="i18nLocal.t('tip.cpu')"
                required
                :rules="objRules.cpu"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.capability.memory"
                :label="i18nLocal.t('tip.memory')"
                required
                :rules="objRules.memory"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.capability['nvidia.com/gpu']"
                :label="i18nLocal.t('tip.gpu')"
                required
                :rules="objRules.gpu"
                type="number"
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
  import { sizeOfCpu, sizeOfStorage } from '@kubegems/libs/utils/helpers';
  import { reactive, ref } from 'vue';

  import { Queue } from '../../../api/queue';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      resource?: { cpu: number; memory: number; gpu: number };
    }>(),
    {
      resource: void 0,
    },
  );

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const obj = ref<Queue>(
    new Queue({
      capability: {
        cpu: void 0,
        memory: void 0,
        'nvidia.com/gpu': void 0,
      },
    }),
  );
  const objRules = {
    cpu: [
      required,
      (v) => !!new RegExp('^\\d+[m]?$').test(v) || i18nLocal.t('ruler.cpu_format_rule'),
      (v) => sizeOfCpu(v) <= props.resource.cpu || i18nLocal.t('ruler.cpu_max_rule'),
    ],
    memory: [
      required,
      (v) => !!new RegExp('(^\\d+[M|G]i$)|(^0$)').test(v) || i18nLocal.t('ruler.memory_format_rule'),
      (v) => sizeOfStorage(v) <= props.resource.memory || i18nLocal.t('ruler.memory_max_rule'),
    ],
    gpu: [required, (v) => v <= props.resource.gpu || i18nLocal.t('ruler.gpu_max_rule')],
  };

  const open = async (): Promise<void> => {
    state.dialog = true;
  };
  const init = async (item: Queue): Promise<void> => {
    const data = await new Queue(item).getQueue();
    if (!data.capability) {
      noLimit.value = true;
      data.capability = { cpu: void 0, memory: void 0, 'nvidia.com/gpu': void 0 };
    }
    obj.value = new Queue(data);
  };
  defineExpose({
    open,
    init,
  });

  const noLimit = ref(false);
  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      if (
        (obj.value.capability.cpu === '0' &&
          obj.value.capability.memory === '0' &&
          obj.value.capability['nvidia.com/gpu'] === '0') ||
        noLimit.value
      ) {
        delete obj.value.capability;
      }
      await new Queue(obj.value).updateQueue();
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    obj.value = new Queue();
    noLimit.value = false;
  };
</script>
