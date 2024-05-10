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
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('tip.sync_task')])
        : i18n.t('operate.create_c', [i18nLocal.t('tip.sync_task')])
    "
    :width="600"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <v-row v-if="false" class="my-0 px-1">
          <v-col v-for="(item, index) in typeItems" :key="index" class="pt-0" cols="3">
            <v-card
              :class="`kubegems__pointer ${taskType === item.value ? 'lightprimary' : ''}`"
              outlined
              @click.stop="setTaskType(item.value)"
            >
              <v-list-item three-line>
                <v-list-item-content>
                  <v-list-item-title class="text-body-2 kubegems__pointer">
                    <div v-for="(icon, index) in item.icon" :key="index" class="float-left">
                      <BaseLogo
                        class="mr-2"
                        color="primary"
                        default-logo="none"
                        :icon-name="icon"
                        :ml="0"
                        :mt="0"
                        :width="24"
                      />
                    </div>
                    <div class="float-left asset__type text-body-1 text--primary">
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

        <BaseSubTitle :title="i18nLocal.t('tip.task_conf')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.config.endpoint"
                :label="i18nLocal.t('tip.endpoint')"
                placeholder="https://oss-cn-beijing.aliyuncs.com"
                required
                :rules="objRules.endpoint"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model.trim="obj.config.bucket" label="Bucket" required :rules="objRules.bucket" />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.config.accessKey"
                :append-icon="state.showAccessKey ? 'mdi-eye' : 'mdi-eye-off'"
                label="AccessKey"
                required
                :rules="objRules.accessKey"
                :type="state.showAccessKey ? 'text' : 'password'"
                @click:append="state.showAccessKey = !state.showAccessKey"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.trim="obj.config.secretKey"
                :append-icon="state.showSecretKey ? 'mdi-eye' : 'mdi-eye-off'"
                label="SecretKey"
                required
                :rules="objRules.secretKey"
                :type="state.showSecretKey ? 'text' : 'password'"
                @click:append="state.showSecretKey = !state.showSecretKey"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        <BaseIcon class="mr-1" color="primary" height="22px" icon="tabler:square-rounded-check" width="22px" />
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy, randomString } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { AsyncTask } from '../../../../api/task';
  import { Workspace } from '../../../../api/workspace';
  import { COPYDATA_JOB_IMAGE } from '../../../../constants/job';
  import { useI18n } from '../../i18n';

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

  const state = reactive({
    dialog: false,
    edit: false,
    valid: false,
    showAccessKey: false,
    showSecretKey: false,
  });

  const taskType = ref('AWSS3');
  const typeItems = [
    { text: 'AWS S3', desc: i18nLocal.t('tip.from', [i18nLocal.t('tip.aws')]), value: 'AWSS3', icon: ['aws'] },
    {
      text: 'AliYun OSS',
      desc: i18nLocal.t('tip.from', [i18nLocal.t('tip.aliyun')]),
      value: 'AliyunOSS',
      icon: ['aliyun'],
    },
    { text: 'Minio', desc: i18nLocal.t('tip.from', [i18nLocal.t('tip.minio')]), value: 'Minio', icon: ['minio'] },
    { text: 'Ceph RGW', desc: i18nLocal.t('tip.from', [i18nLocal.t('tip.ceph')]), value: 'CephRGW', icon: ['ceph'] },
  ];
  const setTaskType = (type) => {
    taskType.value = type;
  };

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

  const open = () => {
    state.dialog = true;
  };
  const init = (item: AsyncTask) => {
    state.edit = true;
    obj.value = deepCopy(item);
  };
  defineExpose({
    open,
    init,
  });

  const emit = defineEmits(['refresh']);

  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      if (state.edit) await new AsyncTask(obj.value).updateTask();
      else await new AsyncTask(obj.value).addTask();
      reset();
      emit('refresh');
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
