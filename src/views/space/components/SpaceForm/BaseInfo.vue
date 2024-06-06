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
  <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
    <BaseSubTitle
      :title="
        i18n.t('form.definition', [
          meta.type !== 'personal' ? i18nLocal.t('resource.conda') : i18nLocal.t('resource.workspace'),
        ])
      "
    />
    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="obj.displayName"
            :label="i18nLocal.t('tip.display_name')"
            required
            :rules="objRules.displayName"
            @input="
              () => {
                if (!edit) obj.name = obj.displayName;
              }
            "
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model.trim="obj.name"
            :label="meta.type !== 'personal' ? i18nLocal.t('tip.conda_name') : i18nLocal.t('tip.workspace_name')"
            :readonly="edit"
            required
            :rules="objRules.name"
          />
        </v-col>
        <v-col cols="12">
          <v-textarea
            v-model="obj.description"
            auto-grow
            :label="meta.type !== 'personal' ? i18nLocal.t('tip.conda_desc') : i18nLocal.t('tip.workspace_desc')"
            required
            :rules="objRules.description"
          />
        </v-col>
        <template v-if="meta.type === 'personal'">
          <v-col cols="12">
            <v-text-field
              v-model.trim="targetPath"
              :label="i18nLocal.t('tip.workspace_mount')"
              required
              :rules="objRules.targetPath"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model.trim="obj.config.capacity"
              :label="i18nLocal.t('tip.workspace_capacity')"
              required
              :rules="objRules.capacity"
            />
          </v-col>
        </template>
      </v-row>
    </v-card-text>

    <template v-if="isTemplate">
      <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.template_metadata')])" />
      <v-row class="mt-3 mx-0">
        <v-col cols="6">
          <v-text-field
            v-model.trim="obj.annotations[`pai.kubegems.io/icon`]"
            :label="i18nLocal.t('tip.template_icon')"
            required
          />
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model.trim="obj.annotations[`pai.kubegems.io/description-markdown-url`]"
            :label="i18nLocal.t('tip.template_md_url')"
            required
          />
        </v-col>
        <v-col cols="12">
          <div class="text-body-1">{{ i18nLocal.t('tip.template_md') }}</div>
          <quill-editor
            v-model="obj.annotations[`pai.kubegems.io/description-markdown`]"
            :options="{
              placeholder: '',
              theme: 'snow',
            }"
          />
        </v-col>
      </v-row>
    </template>

    <template v-if="meta.type !== 'personal' && !isTemplate && !edit">
      <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.conda_type')])" />
      <v-row class="mt-3 mx-0">
        <v-col v-for="(item, index) in condaTypeItems" :key="index" class="pt-0" cols="6">
          <v-card
            :class="`kubegems__pointer`"
            outlined
            :style="{ border: condaType === item.value ? `2px solid ${store.state.ThemeColor}` : '' }"
            @click.stop="setCondaType(item.value)"
          >
            <v-list-item three-line>
              <v-list-item-content>
                <v-list-item-title class="text-body-2 kubegems__pointer">
                  <div class="float-left">
                    <BaseLogo class="mr-2" default-logo="none" :icon-name="item.icon" :ml="0" :mt="0" :width="24" />
                  </div>
                  <div class="float-left view__type text--primary text-body-1">
                    {{ item.text }}
                  </div>

                  <div class="kubegems__clear-float" />
                </v-list-item-title>
                <v-list-item-subtitle>
                  <span class="text-body-2 text--secondary"> {{ item.desc }} </span>
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-card>
        </v-col>
      </v-row>

      <CondaTemplateList v-if="condaType === 'condatemplate'" v-model="conda" />
    </template>
  </v-form>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useMeta } from '@kubegems/extension/router';
  import { name, required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { PAI_CONDA_CATALOG_KEY, PAI_CONDA_FROM_KEY, PAI_SET_MOUNT_PATH_KEY } from '@kubegems/libs/constants/label';
  import { deepCopy, randomString } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';
  import { quillEditor } from 'vue-quill-editor';

  import { Conda } from '../../../../api/conda';
  import { Workspace } from '../../../../api/workspace';
  import { INIT_PYTHON_JOB_IMAGE } from '../../../../constants/job';
  import { useI18n } from '../../i18n';
  import CondaTemplateList from './CondaTemplateList.vue';

  import 'quill/dist/quill.core.css';
  import 'quill/dist/quill.snow.css';

  const props = withDefaults(
    defineProps<{
      set?: Workspace | Conda;
      edit?: boolean;
      isTemplate?: boolean;
    }>(),
    {
      set: void 0,
      edit: false,
      isTemplate: false,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const meta = useMeta();
  const store = useStore();

  const state = reactive({
    valid: false,
  });

  const emit = defineEmits(['updateStep']);
  const condaType = ref('condatemplate');
  const condaTypeItems = [
    { text: 'Conda Template', desc: i18nLocal.t('tip.from_conda'), value: 'condatemplate', icon: 'data-conda' },
    { text: i18nLocal.t('tip.custom_env'), desc: i18nLocal.t('tip.from_custom'), value: 'developenv', icon: 'python' },
  ];
  const setCondaType = (type: string) => {
    if (props.edit) return;
    condaType.value = type;
    emit('updateStep', condaType.value === 'condatemplate' ? 1 : 2);
  };

  const obj = ref<Workspace>(new Workspace());
  const objRules = {
    name: [required, name],
    displayName: [required],
    description: [],
    targetPath: [required, (v) => new RegExp('^/').test(v) || i18nLocal.t('ruler.abs_path')],
    capacity: [required, (v) => !!new RegExp('(^\\d+[G|T]i$)|(^0$)').test(v) || i18nLocal.t('ruler.capacity_rule')],
  };

  const targetPath = ref(meta.value.type === 'personal' ? '/datas/workspaces' : '/datas/conda');

  const conda = ref<Workspace>();
  watch(
    () => conda.value,
    (newValue) => {
      if (newValue && newValue.name) {
        if (meta.value.type === 'developenv') {
          obj.value.labels[PAI_CONDA_CATALOG_KEY] = 'developenv';
          obj.value.config.capacity = newValue.config.capacity;
          obj.value.annotations[PAI_SET_MOUNT_PATH_KEY] = newValue.annotations[PAI_SET_MOUNT_PATH_KEY];
          obj.value.annotations[PAI_CONDA_FROM_KEY] = newValue.name;
          obj.value.tenant = store.getters.Tenant().TenantName;
          obj.value.region = store.getters.Region().RegionName;
          const downloader = newValue.downloaders?.find((d) => d.kind === 'PythonEnv');
          obj.value.downloaders = [
            {
              name: `${obj.value.name || randomString(6)}-init-python-env-${randomString(6)}`,
              kind: 'PythonEnv',
              config: {
                image: INIT_PYTHON_JOB_IMAGE,
                requires: downloader?.config?.requires || '',
                version: downloader?.config?.version || '',
              },
            } as any,
          ];
        }
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        obj.value = deepCopy(newValue);
        targetPath.value =
          obj.value.annotations?.[PAI_SET_MOUNT_PATH_KEY] ||
          (meta.value.type === 'personal' ? '/datas/workspaces' : '/datas/conda');
      }
    },
    { deep: true, immediate: true },
  );

  const form = ref<any>(void 0);
  const validate = (): boolean => {
    if (form.value.validate()) {
      if (
        condaType.value === 'developenv' ||
        props.edit ||
        meta.value.type === 'condatemplate' ||
        meta.value.type === 'personal'
      ) {
        return true;
      } else {
        if (conda.value) return true;
        store.commit('SET_SNACKBAR', {
          text: i18nLocal.t('tip.select_one_template'),
          color: 'warning',
        });
        return false;
      }
    }
    return false;
  };

  const getData = () => {
    obj.value.annotations[PAI_SET_MOUNT_PATH_KEY] = targetPath.value;
    return obj.value;
  };

  const reset = (): void => {
    form.value.resetValidation();
    obj.value = new Workspace();
    targetPath.value = meta.value.type === 'personal' ? '/datas/workspaces' : '/datas/conda';
  };

  defineExpose({
    validate,
    reset,
    getData,
  });
</script>

<style lang="scss">
  .ql-editor {
    min-height: 150px;
    font-size: 16px;
    color: rgba(0, 0, 0, 0.87);
    max-height: 400px;
    overflow-y: auto;
  }

  .bordered {
    border: 2px solid var(--primary);
  }
</style>
