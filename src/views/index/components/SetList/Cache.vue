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
    icon="mdi-cached"
    :title="i18nLocal.t('operate.cache', [i18nLocal.t(`resource.${state.kind}`)])"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-flex>
        <BaseSubTitle
          :title="i18n.t('form.definition', [i18nLocal.t('operate.cache', [i18nLocal.t(`resource.${state.kind}`)])])"
        />
        <v-card-text class="pa-2">
          <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
            <v-row>
              <v-col cols="12">
                <v-autocomplete
                  v-model="obj.region"
                  color="primary"
                  hide-selected
                  :items="regionItems"
                  :label="i18nLocal.t('tip.region')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.region"
                >
                  <template #selection="{ item }">
                    <v-chip color="primary" small>
                      {{ item.text }}
                    </v-chip>
                  </template>
                </v-autocomplete>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
      </v-flex>
    </template>
    <template #action>
      <v-btn class="float-right" color="primary" :loading="store.state.Circular" text @click="confirm">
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
  import { reactive, ref } from 'vue';

  import { Downloader, HuggingfaceConfig, SetBase, ModelXConfig } from '../../../../api/base';
  import { Dataset } from '../../../../api/dataset';
  import { AIBase } from '../../../../api/model';
  import { Modelset } from '../../../../api/modelset';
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

  const regionItems = store.state.pai.RegionStore?.map((item) => {
    return {
      text: item.name,
      value: item.name,
    };
  });

  const obj = ref({
    region: 0,
  });
  const objRules = {
    region: [required],
  };

  const open = (): void => {
    state.dialog = true;
  };

  const item = ref<AIBase>(new AIBase());
  const init = (_item: AIBase, kind: string): void => {
    state.kind = kind;
    item.value = _item;
  };

  defineExpose({
    open,
    init,
  });

  const form = ref<any>(null);
  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
  };

  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      const set = new SetBase({
        name: item.value.name,
        public: true,
        region: store.getters.Region().RegionName,
        tenant: routeParams.value.name,
        description: item.value.task,
        downloaders: [
          new Downloader({
            name: routeParams.value.name,
            kind: routeParams.value.name === 'huggingface' ? 'HuggingFace' : 'ModelX',
            config:
              routeParams.value.name === 'huggingface'
                ? new HuggingfaceConfig({ name: item.value.name })
                : new ModelXConfig({ name: item.value.name }),
          }),
        ],
      });
      if (state.kind === 'models') {
        new Modelset(set).addModelset();
      } else if (state.kind === 'datasets') {
        new Dataset(set).addDataset();
      }
      reset();
    }
  };
</script>
