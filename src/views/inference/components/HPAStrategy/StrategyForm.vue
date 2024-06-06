<!--
 * xiaoshi
 * Copyright (C) 2024  xiaoshiai.cn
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
  <BaseDialog v-model="state.dialog" :title="i18nLocal.t('tip.auto_scale_policy')" :width="500" @reset="reset">
    <template #content>
      <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.auto_scale_policy')])" />
      <v-card-text class="px-2 pb-0">
        <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
          <v-text-field
            v-model="obj.spec.triggers[0].metadata.value"
            class="my-0"
            :label="i18nLocal.t('tip.cpu_trigger')"
            max="100"
            min="0"
            required
            :rules="objRules.cpu"
            suffix="%"
            type="number"
          />
          <v-text-field
            v-model="obj.spec.triggers[1].metadata.value"
            class="my-0"
            :label="i18nLocal.t('tip.memory_trigger')"
            max="100"
            min="0"
            required
            :rules="objRules.memory"
            suffix="%"
            type="number"
          />
          <v-text-field
            v-model="obj.spec.triggers[2].metadata.threshold"
            class="my-0"
            :label="i18nLocal.t('tip.gpu_trigger')"
            max="100"
            min="0"
            required
            :rules="objRules.gpu"
            suffix="%"
            type="number"
          />
          <v-text-field
            v-model.number="obj.spec.minReplicaCount"
            class="my-0"
            :label="i18nLocal.t('tip.min_replicas')"
            max="100"
            min="0"
            required
            :rules="objRules.minReplicaCount"
            type="number"
          />
          <v-text-field
            v-model.number="obj.spec.maxReplicaCount"
            class="my-0"
            :label="i18nLocal.t('tip.max_replicas')"
            max="100"
            min="0"
            required
            :rules="objRules.maxReplicaCount"
            type="number"
          />
        </v-form>
      </v-card-text>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>
<script lang="ts" setup>
  import { HPA } from '@kubegems/api/typed/kedahpa';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Job } from '../../../../api/job';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
      hpa?: HPA;
    }>(),
    {
      job: void 0,
      hpa: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();
  const i18n = useGlobalI18n();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const obj = ref<HPA>(new HPA());

  watch(
    () => props.hpa,
    (newVal) => {
      if (newVal) {
        obj.value = new HPA(deepCopy(newVal));
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  watch(
    () => props.job,
    (newVal) => {
      if (newVal && newVal.name) {
        obj.value.metadata.name = `${newVal.tenant}-${newVal.name}`;
        obj.value.spec.scaleTargetRef.name = `${newVal.tenant}-${newVal.name}`;
        obj.value.spec.advanced.horizontalPodAutoscalerConfig.name = `${newVal.tenant}-${newVal.name}`;
        obj.value.spec.triggers[2].metadata.query = obj.value.spec.triggers[2].metadata.query.replace(
          '$1',
          `${newVal.tenant}-${newVal.name}-.*?-.*`,
        );
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const ruleTrigger = (v) => {
    if (v !== '') {
      if (!new RegExp('^\\d+$').test(v)) {
        return i18nLocal.t('tip.number_rule');
      } else {
        if (parseInt(v) <= 0) return i18nLocal.t('tip.limit_min_rule');
        if (parseInt(v) > 100) return i18nLocal.t('tip.limit_max_rule');
        return true;
      }
    }
    return true;
  };
  const objRules = {
    cpu: [ruleTrigger],
    memory: [ruleTrigger],
    gpu: [ruleTrigger],
    minReplicaCount: [(v) => parseInt(v) >= 0 || i18nLocal.t('tip.limit_min_rule')],
    maxReplicaCount: [
      (v) => parseInt(v) >= 0 || i18nLocal.t('tip.limit_min_rule'),
      (v) => obj.value.spec.minReplicaCount < parseInt(v) || i18nLocal.t('tip.min_gte_max_rule'),
    ],
  };

  const open = (edit = false) => {
    state.dialog = true;
    state.edit = edit;
  };

  defineExpose({
    open,
  });

  const reset = () => {
    state.dialog = false;
    obj.value = new HPA();
    form.value.resetValidation();
  };

  const emit = defineEmits(['refresh']);

  const form = ref(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      if (state.edit) {
        await new HPA(obj.value).updateHPA(store.getters.Region().ClusterName);
      } else {
        await new HPA(obj.value).addHPA(store.getters.Region().ClusterName);
      }
      emit('refresh');
      reset();
    }
  };
</script>
