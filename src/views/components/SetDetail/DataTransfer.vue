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
    <v-card class="pa-4 mt-3" outlined>
      <div>{{ i18nLocal.t('tip.task_conf') }}</div>

      <v-form ref="form" v-model="state.valid" class="mt-3" lazy-validation @submit.prevent>
        <v-row>
          <v-col cols="6">
            <v-text-field
              v-model.trim="obj.config.endpoint"
              dense
              :label="i18nLocal.t('tip.endpoint')"
              outlined
              placeholder="https://oss-cn-beijing.aliyuncs.com"
              required
              :rules="objRules.endpoint"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model.trim="obj.config.bucket"
              dense
              label="Bucket"
              outlined
              required
              :rules="objRules.bucket"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model.trim="obj.config.accessKey"
              :append-icon="state.showAccessKey ? 'mdi-eye' : 'mdi-eye-off'"
              dense
              label="AccessKey"
              outlined
              required
              :rules="objRules.accessKey"
              :type="state.showAccessKey ? 'text' : 'password'"
              @click:append="state.showAccessKey = !state.showAccessKey"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model.trim="obj.config.secretKey"
              :append-icon="state.showSecretKey ? 'mdi-eye' : 'mdi-eye-off'"
              dense
              label="SecretKey"
              outlined
              required
              :rules="objRules.secretKey"
              :type="state.showSecretKey ? 'text' : 'password'"
              @click:append="state.showSecretKey = !state.showSecretKey"
            />
          </v-col>
        </v-row>
      </v-form>

      <v-btn color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery, useRouter } from '@kubegems/extension/router';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { randomString } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { AsyncTask } from '../../../api/task';
  import { Workspace } from '../../../api/workspace';
  import { COPYDATA_JOB_IMAGE } from '../../../constants/job';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const router = useRouter();
  const routeParams = useParams();
  const query = useQuery();

  const state = reactive({
    dialog: false,
    edit: false,
    valid: false,
    showAccessKey: false,
    showSecretKey: false,
  });

  const obj = ref<AsyncTask>(
    new AsyncTask({
      config: {
        endpoint: '',
        bucket: '',
        accessKey: '',
        secretKey: '',
        image: COPYDATA_JOB_IMAGE,
      },
    }),
  );
  const objRules = {
    endpoint: [required],
    region: [required],
    bucket: [required],
    accessKey: [required],
    secretKey: [required],
  };

  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        obj.value.kind = 'CopyData';
        obj.value.name = `${newValue.name}-${randomString(6)}`;
        obj.value.storageSetKind = newValue.kind;
        obj.value.storageSetName = newValue.name;
        obj.value.region = newValue.region;
        obj.value.tenant = newValue.tenant;
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      if (state.edit) await new AsyncTask(obj.value).updateTask();
      else await new AsyncTask(obj.value).addTask();
      reset();
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.create_task_success'),
        color: 'success',
      });
      router.replace({
        params: { ...routeParams.value },
        query: {
          ...query.value,
          tab: 'task',
        },
      });
    }
  };

  const reset = () => {
    state.dialog = false;
    state.edit = false;
    obj.value = new AsyncTask({
      config: {
        endpoint: '',
        bucket: '',
        accessKey: '',
        secretKey: '',
        image: COPYDATA_JOB_IMAGE,
      },
    });
    form.value.resetValidation();
  };
</script>
