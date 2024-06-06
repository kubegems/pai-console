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
  <div>
    <v-container fluid>
      <BaseRegionHeader />
      <div class="text-h6 mb-3 d-flex white pa-3 rounded" :style="{ lineHeight: '36px' }">
        {{
          i18nLocal.t(state.edit ? 'tip.update' : 'tip.create', [routeParams.name, i18nLocal.t(`tip.${query.kind}`)])
        }}

        <v-spacer />
        <v-btn color="primary" :loading="store.state.Circular" text @click.stop="confirm">
          {{ i18n.t('operate.confirm') }}
        </v-btn>
      </div>
      <v-form
        ref="form"
        v-model="state.valid"
        lazy-validation
        :style="{ overflowY: 'auto', height: `calc(100vh - ${84 * store.state.Scale}px)` }"
        @submit.prevent
      >
        <v-card class="pa-3" outlined>
          <BaseSubTitle
            class="my-0 mt-0"
            color="kubegems__sub_title_bg"
            :divider="false"
            in-form
            :title="i18nLocal.t('tip.basic')"
          />
          <v-card-text class="pa-2">
            <v-row class="mt-0">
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
        </v-card>

        <div class="mt-3 mx-0">
          <BaseParam
            v-for="(param, index) in params"
            :id="`p${index}`"
            :key="`p${index}`"
            :all-params="params"
            :app-values="appValues"
            class="mt-0"
            :cluster-name="''"
            :cols="param.cols || 12"
            outliend
            :param="param"
            v-bind="$attrs"
            v-on="$listeners"
            @changeBasicFormParam="changeBasicFormParam"
          />
        </div>
      </v-form>
    </v-container>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useName, useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { name, required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { convertObjectToArray, deleteHiddenParams, retrieveFromSchema } from '@kubegems/libs/utils/schema';
  import { deleteValue, setValue } from '@kubegems/libs/utils/yaml';
  import { onMounted, reactive, ref } from 'vue';

  import { JobByTemplate, JobTemplate } from '../../api/jobtemplate';
  import { useLogoImage } from './hooks/hook';
  import { useI18n } from './i18n';

  const routeParams = useParams();
  const i18nLocal = useI18n();
  const store = useStore();
  const router = useRouter();
  const i18n = useGlobalI18n();
  const query = useQuery();

  const obj = ref<JobByTemplate>(new JobByTemplate());
  const jsonSchema = ref({});
  const jsonValues = ref({});

  const kindMap = {
    tuning: 'training',
    inference: 'inference',
  };

  const template = ref<JobTemplate>();
  const getTuningTemplate = async () => {
    template.value = await new JobTemplate({
      kind: kindMap[query.value.kind] || 'training',
      name: routeParams.value.name,
    }).getTemplate({
      noprocessing: true,
    });
    obj.value.kind = kindMap[query.value.kind] || 'training';
    jsonSchema.value = template.value.config.schema;
    renderSchema(jsonSchema.value, jsonValues.value);
  };

  const getTuning = async () => {
    const data = await new JobByTemplate({
      tenant: store.getters.Tenant().TenantName,
      region: store.getters.Region().RegionName,
      kind: kindMap[query.value.kind] || 'training',
      name: routeParams.value.id,
    }).getJob();
    obj.value = data || new JobByTemplate();
    jsonValues.value = obj.value.values;
  };

  const objRules = {
    displayName: [required],
    name: [required, name],
    description: [],
  };

  onMounted(async () => {
    if (useName().value === 'pai-llm-update') {
      state.edit = true;
      await getTuning();
    }
    getTuningTemplate();
  });

  const appValues = ref({});
  const schemaJson = ref({});
  const params = ref([]);
  const renderSchema = (_schema, _value = {}) => {
    if (!_schema) return;
    appValues.value = _value;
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

    appValues.value = convertObjectToArray(appValues.value);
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
      obj.value.region = store.getters.Region().RegionName;
      obj.value.values = deleteHiddenParams(appValues.value, schemaJson.value);
      obj.value.templateName = template.value.name;
      obj.value.annotations[`${kindMap[query.value.kind] || 'training'}-framework`] = template.value.name;
      obj.value.labels['llm-job-type'] = query.value.kind;

      if (state.edit) {
        await new JobByTemplate(obj.value).updateJob();
      } else {
        await new JobByTemplate(obj.value).addJob();
      }

      router.push({
        name: 'pai-llm-tuning',
        params: { ...routeParams.value },
      });
    }
  };
</script>
