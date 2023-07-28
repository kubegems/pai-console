<!--
 * Copyright 2022 The kubegems.io Authors
 * 
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *       http://www.apache.org/licenses/LICENSE-2.0
 * 
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License. 
-->
<template>
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-cube"
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('tip.project')])
        : i18n.t('operate.add_c', [i18nLocal.t('tip.project')])
    "
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.project')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="project.name"
                class="my-0"
                :label="i18nLocal.t('tip.name')"
                :readonly="state.edit"
                required
                :rules="objRules.name"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="project.annotations['description']"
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
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref } from 'vue';

  import { HubProject } from '../../../../api/hub';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const store = useStore();
  const i18nLocal = useI18n();

  const state = reactive({
    dialog: false,
    edit: false,
    valid: false,
  });

  const project = ref<HubProject>(new HubProject());
  const objRules = {
    name: [required],
    description: [required],
  };

  const open = (): void => {
    state.dialog = true;
  };

  const init = async (item: HubProject): Promise<void> => {
    state.edit = true;
    const data = await new HubProject({ name: item.name }).getProject();
    project.value = deepCopy(data);
    if (!project.value.annotations) {
      project.value.annotations = { description: '' };
    }
  };
  defineExpose({
    init,
    open,
  });

  const form = ref<any>(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate()) {
      if (state.edit) {
        await new HubProject(project.value).updateProject();
      } else {
        await new HubProject(project.value).addProject();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.reset();
    state.edit = false;
    project.value = new HubProject();
  };
</script>
