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
  <BaseDialog
    v-model="state.dialog"
    icon="tabler:affiliate"
    :intro="intro"
    :intro-width="600"
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('resource.tuning_image')])
        : i18n.t('operate.add_c', [i18nLocal.t('resource.tuning_image')])
    "
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <component :is="components[state.step]" ref="form" :edit="state.edit" :job="obj" @updateSchema="renderSchema" />
    </template>
    <template #action>
      <v-btn
        v-if="state.step === 1"
        class="float-right mx-2"
        color="primary"
        :loading="store.state.Circular"
        text
        @click="confirm"
      >
        <BaseIcon
          class="mr-1"
          :color="config.theme.THEME_COLOR.primary"
          height="22px"
          icon="tabler:square-rounded-check"
          width="22px"
        />
        {{ i18n.t('operate.confirm') }}
      </v-btn>
      <v-btn
        v-if="state.step >= 0 && state.step < state.totalStep - 1"
        class="float-right mx-2"
        color="primary"
        text
        @click="next"
      >
        <BaseIcon
          class="mr-1"
          :color="config.theme.THEME_COLOR.primary"
          height="22px"
          icon="tabler:square-rounded-arrow-right"
          width="22px"
        />
        {{ i18n.t('operate.next') }}
      </v-btn>
      <v-btn
        v-if="state.step > 0 && state.step <= state.totalStep - 1"
        class="float-right mx-2"
        color="primary"
        text
        @click="previous"
      >
        <BaseIcon
          class="mr-1"
          :color="config.theme.THEME_COLOR.primary"
          height="22px"
          icon="tabler:square-rounded-arrow-left"
          width="22px"
        />
        {{ i18n.t('operate.previous') }}
      </v-btn>
    </template>
    <template #intro>
      <div class="divider" />
      <div class="mx-3">
        <BaseSubTitle :title="i18nLocal.t('tip.schema_preview')" />
        <v-card :class="`pa-3 kubegems__rounded_small mt-3 mx-2`" outlined>
          <BaseParam
            v-for="(param, index) in params"
            :id="`p${index}`"
            :key="`p${index}`"
            :all-params="params"
            :app-values="appValues"
            class="mt-0"
            :cluster-name="''"
            :param="param"
            v-bind="$attrs"
            v-on="$listeners"
            @changeBasicFormParam="changeBasicFormParam"
          />
        </v-card>
      </div>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { KUBEGEMS_GROUP } from '@kubegems/libs/constants/gvk';
  import { retrieveFromSchema } from '@kubegems/libs/utils/schema';
  import { deleteValue, setValue } from '@kubegems/libs/utils/yaml';
  import { computed, reactive, ref } from 'vue';

  import { JobTemplate } from '../../../../api/jobtemplate';
  import { useI18n } from '../../i18n';
  import BaseInfo from './BaseInfo.vue';
  import SchemaTemplate from './SchemaTemplate.vue';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    step: 0,
    totalStep: 2,
    edit: false,
  });

  let components = ref([BaseInfo, SchemaTemplate]);

  const obj = ref<JobTemplate>(new JobTemplate());

  const open = (): void => {
    state.dialog = true;
    if (!state.edit) {
      obj.value.annotations = {
        [`pai.${KUBEGEMS_GROUP}/description-markdown-url`]: '',
        [`pai.${KUBEGEMS_GROUP}/description-markdown`]: '',
        [`pai.${KUBEGEMS_GROUP}/icon`]: '',
        [`pai.${KUBEGEMS_GROUP}/job-tensorboard-logdir`]: '',
      };
    }
  };
  const init = async (item: JobTemplate): Promise<void> => {
    state.edit = true;
    const data = await new JobTemplate(item).getTemplate();
    obj.value = data;
  };
  defineExpose({
    open,
    init,
  });

  const form = ref<any>(void 0);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate()) {
      if (state.edit) await new JobTemplate(obj.value).updateTemplate();
      else await new JobTemplate(obj.value).addTemplate();
      reset();
      emit('refresh');
    }
  };

  const intro = computed(() => {
    return state.step === 1;
  });

  const next = async (): Promise<void> => {
    if (form.value.validate()) {
      state.step += 1;
    }
  };
  const previous = (): void => {
    state.step -= 1;
  };

  const reset = (): void => {
    state.dialog = false;
    state.step = 0;
    state.edit = false;
    form.value.reset();
    obj.value = new JobTemplate();
  };

  const appValues = ref({});
  const params = ref([]);
  const schemaJson = ref({});

  const renderSchema = (_schema) => {
    if (!_schema) return;
    appValues.value = {};
    schemaJson.value = _schema;
    params.value = retrieveFromSchema(appValues.value, schemaJson.value, '', true);
  };

  const changeBasicFormParam = (param, value, operate = 'changed', path = '') => {
    if (operate === 'changed') {
      const parentPath = param.path.substr(0, param.path.lastIndexOf('/'));
      const typeFlag = param.path.substr(param.path.lastIndexOf('/') + 1);
      if (parseInt(typeFlag) === 0) {
        appValues.value = setValue(appValues.value, parentPath, []);
      }
      appValues.value = setValue(appValues.value, param.path, value);
    } else if (operate === 'deleted') {
      appValues.value = deleteValue(appValues.value, path);
    } else if (operate === 'set') {
      appValues.value = setValue(appValues.value, path, value);
    }
    reRender();
  };

  const reRender = () => {
    params.value = [];
    params.value = retrieveFromSchema(appValues.value, schemaJson.value, '', true);
  };
</script>

<style lang="scss" scoped>
  .divider {
    position: absolute;
    margin-left: 5px;
    height: calc(100% - 80px);
    border: 0.8px solid #efefef;
  }
</style>
