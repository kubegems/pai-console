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
    <BaseSubTitle :title="i18nLocal.t('tip.init_python')" />

    <v-card-text class="pa-2">
      <v-row>
        <v-col cols="6">
          <v-autocomplete
            v-model="obj.version"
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
        <v-col cols="3">
          <v-switch v-model="resetForce" class="mt-1 mt-5" hide-details inset :label="i18nLocal.t('tip.reset_force')" />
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
            v-model.trim="obj.requires"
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

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { deepCopy, randomString } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Downloader, PythonEnvConfig } from '../../../../api/base';
  import { Conda } from '../../../../api/conda';
  import { Workspace } from '../../../../api/workspace';
  import { INIT_PYTHON_JOB_IMAGE } from '../../../../constants/job';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      set?: Workspace | Conda;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const state = reactive({
    valid: false,
  });

  const obj = ref<PythonEnvConfig>(new PythonEnvConfig());

  const versionText = ref('');
  const resetForce = ref<boolean>(true);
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
      obj.value.version = versionText.value.trim();
      versionText.value = '';
    }
  };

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

  const set = ref<Workspace>(new Workspace());
  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        set.value = deepCopy(newValue);
        if (set.value.downloaders?.[0]) {
          obj.value = set.value.downloaders[0].config as PythonEnvConfig;
          obj.value['pip-server'] = obj.value['pip-server'] || 'https://mirrors.aliyun.com/pypi/simple/';
        }
      }
    },
    { deep: true, immediate: true },
  );

  const form = ref<any>(void 0);
  const validate = (): boolean => {
    return form.value.validate();
  };

  const getData = () => {
    obj.value.image = INIT_PYTHON_JOB_IMAGE;
    obj.value.reset = resetForce.value ? 'true' : 'false';
    set.value.downloaders = [
      {
        name: `${set.value.name}-init-python-env-${randomString(6)}`,
        kind: 'PythonEnv',
        config: obj.value,
      } as Downloader,
    ];

    return set.value;
  };

  const reset = (): void => {
    form.value.resetValidation();
  };

  defineExpose({
    validate,
    reset,
    getData,
  });
</script>
