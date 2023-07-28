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
    icon="mdi-content-copy"
    :title="i18nLocal.t('tip.recomment_content')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-flex>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.recomment_content')])" />
        <v-card-text class="pa-2">
          <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
            <v-row>
              <v-col cols="12">
                <v-textarea
                  v-model="obj.recommentContent"
                  auto-grow
                  :label="i18nLocal.t('tip.recomment_content')"
                  :rules="objRules.recommentContent"
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
      </v-flex>
    </template>
    <template #action>
      <v-btn class="float-right" color="primary" :loading="store.state.Circular" text @click="updateRecommentContent">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams } from '@kubegems/extension/router';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref } from 'vue';

  import { HubRepository } from '../../../../../api/hub';
  import { useI18n } from '../../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const routeParams = useParams();

  const state = reactive({
    dialog: false,
    valid: false,
    kind: 'models',
  });

  const obj = ref({
    recommentContent: '',
  });
  const objRules = {
    recommentContent: [required],
  };

  const open = (): void => {
    state.dialog = true;
  };

  const repository = ref(new HubRepository());
  const init = (item: HubRepository, kind: string): void => {
    state.kind = kind;
    repository.value = deepCopy(item);
    obj.value.recommentContent = repository.value?.annotations?.['recommendation-comment'] || '';
  };

  defineExpose({
    open,
    init,
  });

  const form = ref<any>(null);
  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    obj.value = { recommentContent: '' };
    repository.value = new HubRepository();
  };

  const emit = defineEmits(['refresh']);
  const updateRecommentContent = async (): Promise<void> => {
    repository.value.annotations['recommendation-comment'] = obj.value.recommentContent;
    await new HubRepository(repository.value).updateRepository(routeParams.value.name);
    reset();
    emit('refresh');
  };
</script>
