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
  <v-container fluid>
    <div class="text-h6 mb-5 d-flex">
      <BaseIcon class="mr-2" color="textPrimary" height="32px" icon="tabler:analyze" width="32px" />
      {{ i18nLocal.t(state.edit ? 'tip.update' : 'tip.create', [routeParams.name]) }}

      <v-spacer />
      <v-btn color="primary" text @click.stop="confirm">
        <BaseIcon class="mr-2" height="22px" icon="tabler:square-rounded-check" width="22px" />
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </div>
    <v-form
      ref="form"
      v-model="state.valid"
      lazy-validation
      :style="{ overflowY: 'auto', height: `calc(100vh - ${124 * store.state.Scale}px)` }"
      @submit.prevent
    >
      <BaseSubTitle :title="i18nLocal.t('tip.basic')" />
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
                  if (!state.edit) obj.name = obj.displayName;
                }
              "
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model="obj.name"
              :label="i18nLocal.t('tip.name')"
              :readonly="state.edit"
              required
              :rules="objRules.name"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <v-text-field
              v-model="obj.description"
              :label="i18nLocal.t('tip.desc')"
              required
              :rules="objRules.description"
            />
          </v-col>
        </v-row>
      </v-card-text>

      <BaseSubTitle :title="i18nLocal.t('tip.tuning_params')" />
      <div class="mt-3 mx-2">
        <BaseParam
          v-for="(param, index) in params"
          :id="`p${index}`"
          :key="`p${index}`"
          :all-params="params"
          :app-values="appValues"
          class="mt-0"
          :cluster-name="''"
          :cols="3"
          :param="param"
          v-bind="$attrs"
          v-on="$listeners"
          @changeBasicFormParam="changeBasicFormParam"
        />
      </div>
    </v-form>
  </v-container>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useName, useParams, useRouter } from '@kubegems/extension/router';
  import { name, required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { retrieveFromSchema } from '@kubegems/libs/utils/schema';
  import { deleteValue, setValue } from '@kubegems/libs/utils/yaml';
  import { onMounted, reactive, ref } from 'vue';

  import { Job } from '../../api/job';
  import { JobTemplate } from '../../api/jobtemplate';
  import { useI18n } from './i18n';

  const routeParams = useParams();
  const i18nLocal = useI18n();
  const store = useStore();
  const router = useRouter();
  const i18n = useGlobalI18n();

  const obj = ref<Job>(new Job());
  const jsonSchema = ref({});

  const template = ref<JobTemplate>();
  const getTuningTemplate = async () => {
    template.value = await new JobTemplate({ kind: 'training', name: routeParams.value.name }).getTemplate({
      noprocessing: true,
    });
    obj.value.config.roles[0].image = template.value.config.image;
    obj.value.config.kind = 'tuning';
    obj.value.annotations = {
      tuning_framework: template.value.name,
      tuning_params_schema: JSON.stringify(template.value.config.schema),
    };
    jsonSchema.value = template.value.config.schema;
    renderSchema(jsonSchema.value);
  };

  const getTuning = async () => {
    obj.value = await new Job({ name: routeParams.value.id }).getJob();
  };

  const objRules = {
    displayName: [required],
    name: [required, name],
    description: [],
  };

  onMounted(() => {
    getTuningTemplate();
    if (useName().value === 'pai-tuning-update') {
      state.edit = true;
      getTuning();
    }
  });

  const appValues = ref({});
  const schemaJson = ref({});
  const params = ref([]);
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

  const state = reactive({
    valid: false,
    edit: false,
  });
  const form = ref<any>(void 0);

  const confirm = async (): Promise<void> => {
    if (form.value.validate()) {
      obj.value.tenant = store.getters.Tenant().TenantName;
      obj.value.config.queue = store.getters.Tenant().TenantName;
      return;
      if (state.edit) {
        await new Job(obj.value).updateJob();
      } else {
        await new Job(obj.value).addJob();
      }

      router.push({
        name: 'pai-tuning',
      });
    }
  };
</script>
