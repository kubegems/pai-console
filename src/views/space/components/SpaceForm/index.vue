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
    :title="
      state.edit
        ? i18n.t('operate.update_c', [
            meta.type !== 'personal' ? i18nLocal.t('resource.conda') : i18nLocal.t('resource.workspace'),
          ])
        : i18n.t('operate.create_c', [
            meta.type !== 'personal' ? i18nLocal.t('resource.conda') : i18nLocal.t('resource.workspace'),
          ])
    "
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <component
        :is="components[state.step]"
        ref="form"
        :edit="state.edit"
        :is-template="state.isTemplate"
        :set="obj"
        @refresh="refresh"
        @updateStep="updateStep"
      />
    </template>
    <template #action>
      <v-btn
        v-if="state.step === 1 || state.totalStep === 1"
        class="float-right mx-2"
        color="primary"
        :loading="store.state.Circular"
        text
        @click="confirm"
      >
        {{ i18n.t('operate.confirm') }}
      </v-btn>
      <v-btn
        v-if="state.step >= 0 && state.step < state.totalStep - 1"
        class="float-right mx-2"
        color="primary"
        text
        @click="next"
      >
        {{ i18n.t('operate.next') }}
      </v-btn>
      <v-btn
        v-if="state.step > 0 && state.step <= state.totalStep - 1"
        class="float-right mx-2"
        color="primary"
        text
        @click="previous"
      >
        {{ i18n.t('operate.previous') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useMeta } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import { PAI_CONDA_CATALOG_KEY, PAI_WORKSPACE_CATALOG_KEY } from '@kubegems/libs/constants/label';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref } from 'vue';

  import { Conda } from '../../../../api/conda';
  import { Template } from '../../../../api/template';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';
  import BaseInfo from './BaseInfo.vue';
  import InitPython from './InitPython.vue';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const meta = useMeta();

  const state = reactive({
    dialog: false,
    step: 0,
    totalStep: 2,
    edit: false,
    isTemplate: false,
  });

  let components = ref([BaseInfo, InitPython]);

  const obj = ref<Workspace | Template | Conda>(new Workspace());

  const refresh = (item: Workspace | Conda) => {
    obj.value = deepCopy(item);
  };

  const type = ref('personal');
  const open = (_type: string, template = false): void => {
    type.value = _type;
    state.isTemplate = template;
    if (state.isTemplate && !state.edit) {
      obj.value.annotations = {
        [`pai.kubegems.io/description-markdown-url`]: '',
        [`pai.kubegems.io/description-markdown`]: '',
        [`pai.kubegems.io/icon`]: '',
      };
    }
    if (template) {
      state.totalStep = 2;
    } else {
      state.totalStep = 1;
    }
    state.dialog = true;
  };
  const init = async (item: Workspace | Template | Conda): Promise<void> => {
    state.edit = true;
    state.totalStep = 1;
    if (state.isTemplate) {
      state.totalStep = 2;
      obj.value = item.config.apply as Template;
    } else {
      let data = void 0;
      if (item.kind === 'workspace') {
        data = await new Workspace(item).getWorkspace();
      } else {
        data = await new Conda(item).getConda();
        state.totalStep = 2;
      }
      obj.value = data;
    }
  };
  defineExpose({
    open,
    init,
  });

  const updateStep = (_step) => {
    state.totalStep = _step;
  };

  const form = ref<any>(void 0);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      obj.value = form.value.getData();
      obj.value.tenant = store.getters.Tenant().TenantName;
      obj.value.region = store.getters.Region().RegionName;
      if (type.value === 'personal') {
        obj.value.labels[PAI_WORKSPACE_CATALOG_KEY] = type.value;
      } else {
        obj.value.labels[PAI_CONDA_CATALOG_KEY] = type.value;
      }
      if (state.edit) {
        state.isTemplate
          ? await new Template({
              config: { apply: Object.assign(obj.value, { public: true, kind: 'conda' }) },
              annotations: Object.assign(obj.value.annotations, {
                'apply-configuration': JSON.stringify(obj.value),
              }),
              labels: obj.value.labels,
              name: obj.value.name,
              displayName: obj.value.displayName,
              description: obj.value.description,
              kind: 'conda',
            }).updateTemplate()
          : type.value === 'personal'
          ? await new Workspace(obj.value).updateWorkspace()
          : await new Conda(obj.value).updateConda();
      } else {
        state.isTemplate
          ? await new Template({
              config: { apply: Object.assign(obj.value, { public: true, kind: 'conda' }) },
              annotations: Object.assign(obj.value.annotations, {
                'apply-configuration': JSON.stringify(obj.value),
              }),
              labels: obj.value.labels,
              name: obj.value.name,
              displayName: obj.value.displayName,
              description: obj.value.description,
              kind: 'conda',
            }).addTemplate()
          : type.value === 'personal'
          ? await new Workspace(obj.value).addWorkspace()
          : await new Conda(obj.value).addConda();
      }
      reset();
      emit('refresh');
    }
  };

  const next = async (): Promise<void> => {
    if (form.value.validate()) {
      obj.value = form.value.getData();
      state.step += 1;
    }
  };
  const previous = (): void => {
    obj.value = form.value.getData();
    state.step -= 1;
  };

  const reset = (): void => {
    state.dialog = false;
    state.step = 0;
    state.edit = false;
    state.totalStep = 2;
    state.isTemplate = false;
    form.value.reset();
    obj.value = new Workspace();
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
