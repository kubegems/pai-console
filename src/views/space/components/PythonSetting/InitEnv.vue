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
    icon="mdi-checkbox-blank-outline"
    :title="i18nLocal.t('tip.init_python')"
    :width="1200"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.python_version')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-autocomplete
                v-model="obj.config.version"
                color="primary"
                :items="pythonItems"
                :label="i18nLocal.t('tip.main')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.version"
                :search-input.sync="versionText"
                @keydown.enter="createVersion"
              >
                <template #selection="{ item }">
                  {{ item.text }}
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="2">
              <v-switch
                v-model="resetForce"
                class="mt-1 mt-5"
                hide-details
                inset
                :label="i18nLocal.t('tip.reset_force')"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <BaseSubTitle title="Requirements" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model.trim="obj['pip-server']" :label="i18nLocal.t('tip.pypi')" required />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model.trim="obj.config.requires"
                auto-grow
                label="Requirements"
                placeholder="tensorflow==2.3.1;fastapi==0.63.0;"
                required
                :rules="objRules.requires"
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
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { AsyncTask } from '../../../../api/task';
  import { Workspace } from '../../../../api/workspace';
  import { INIT_PYTHON_JOB_IMAGE } from '../../../../constants/job';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      set: Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    valid: false,
    dialog: false,
  });

  const versionText = ref('');
  const pythonItems = ref([
    { text: '3.11.8', value: '3.11.8' },
    { text: '3.12.2', value: '3.12.2' },
    { text: '3.10.14', value: '3.10.14' },
    { text: '3.9.19', value: '3.9.19' },
    { text: '3.8.19', value: '3.8.19' },
    { text: '3.7.17', value: '3.7.17' },
  ]);
  const createVersion = () => {
    const index = pythonItems.value.findIndex((p) => p.text == versionText.value.trim());
    if (index === -1) {
      pythonItems.value.push({ text: versionText.value.trim(), value: versionText.value.trim() });
      obj.value.config.version = versionText.value.trim();
      versionText.value = '';
    }
  };

  const obj = ref<AsyncTask>(
    new AsyncTask({
      config: {
        requires: '',
        version: '',
        reset: 'true',
        image: INIT_PYTHON_JOB_IMAGE,
      },
    }),
  );
  const objRules = {
    requires: [
      (v) =>
        !!(
          (new RegExp('^([\\w-_]+(==|>=|)(\\w|\\.)*;?\\n?)+', 'g').test(v) &&
            new RegExp('^(]|;|\\n|\\d|\\w|)$', 'g').test(v?.[v?.length - 1]) &&
            v.indexOf(' ') === -1) ||
          !v?.trim()
        ) || i18nLocal.t('tip.requirement_error'),
    ],
    version: [required],
  };

  const resetForce = ref<boolean>(true);
  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        obj.value.kind = 'PythonEnv';
        obj.value.name = `${newValue.name}-init-python-env-${randomString(6)}`;
        obj.value.storageSetKind = newValue.kind;
        obj.value.storageSetName = newValue.name;
        obj.value.region = newValue.region;
        obj.value.tenant = newValue.tenant;
        obj.value['pip-server'] = 'https://mirrors.aliyun.com/pypi/simple/';
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const open = () => {
    state.dialog = true;
  };

  defineExpose({
    open,
  });

  const emit = defineEmits(['refresh']);

  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      obj.value.config.reset = resetForce.value.toString();
      obj.value.config.requires = obj.value.config.requires.endsWith(';')
        ? obj.value.config.requires.substr(0, obj.value.config.requires.length - 1)
        : obj.value.config.requires;
      await new AsyncTask(obj.value).addTask();
      reset();
      emit('refresh');
    }
  };

  const reset = () => {
    state.dialog = false;
    obj.value = new AsyncTask({
      config: {
        requires: '',
        version: '',
        reset: true,
        image: INIT_PYTHON_JOB_IMAGE,
      },
    });
    form.value.resetValidation();
  };
</script>
