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
      <div>{{ i18nLocal.t('tip.gateway_set') }}</div>
      <div class="text-body-2 warning--text d-flex">
        {{ i18nLocal.t('tip.gateway_tip') }}
      </div>

      <v-form ref="form" v-model="state.valid" class="mt-3" lazy-validation @submit.prevent>
        <v-row>
          <v-col cols="6">
            <v-autocomplete
              v-model="obj.annotations['nginx.ingress.kubernetes.io/proxy-buffering']"
              color="primary"
              :items="[
                { text: 'on', value: 'on' },
                { text: 'off', value: 'off' },
              ]"
              :label="i18nLocal.t('tip.proxy_buffering')"
              :menu-props="{
                bottom: true,
                left: true,
                origin: `top center`,
                nudgeBottom: '2px',
              }"
              :no-data-text="i18n.t('data.no_data')"
            >
              <template #selection="{ item }">
                {{ item.text }}
              </template>
            </v-autocomplete>
          </v-col>

          <v-col cols="6">
            <v-autocomplete
              v-model="obj.annotations['nginx.ingress.kubernetes.io/enable-cors']"
              color="primary"
              :items="[
                { text: 'true', value: 'true' },
                { text: 'false', value: 'false' },
              ]"
              :label="i18nLocal.t('tip.enable_cors')"
              :menu-props="{
                bottom: true,
                left: true,
                origin: `top center`,
                nudgeBottom: '2px',
              }"
              :no-data-text="i18n.t('data.no_data')"
            >
              <template #selection="{ item }">
                {{ item.text }}
              </template>
            </v-autocomplete>
          </v-col>

          <v-col cols="6">
            <v-text-field
              v-model="obj.annotations['nginx.ingress.kubernetes.io/proxy-connect-timeout']"
              :label="i18nLocal.t('tip.proxy_connect_timeout')"
              required
              type="number"
            />
          </v-col>

          <v-col cols="6">
            <v-text-field
              v-model="obj.annotations['nginx.ingress.kubernetes.io/proxy-send-timeout']"
              :label="i18nLocal.t('tip.proxy_send_timeout')"
              required
              type="number"
            />
          </v-col>

          <v-col cols="6">
            <v-text-field
              v-model="obj.annotations['nginx.ingress.kubernetes.io/proxy-read-timeout']"
              :label="i18nLocal.t('tip.proxy_read_timeout')"
              required
              type="number"
            />
          </v-col>

          <v-col cols="6">
            <v-text-field
              v-model="obj.annotations['nginx.ingress.kubernetes.io/proxy-body-size']"
              :label="i18nLocal.t('tip.proxy_body_size')"
              required
              :rules="roleRule.bodySize"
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
  import { useStore } from '@kubegems/extension/store';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { Job } from '../../../api/job';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const obj = ref<Job>(
    new Job({
      annotations: {
        'nginx.ingress.kubernetes.io/proxy-buffering': 'on',
        'nginx.ingress.kubernetes.io/enable-cors': 'true',
        'nginx.ingress.kubernetes.io/proxy-connect-timeout': '',
        'nginx.ingress.kubernetes.io/proxy-send-timeout': '',
        'nginx.ingress.kubernetes.io/proxy-read-timeout': '',
        'nginx.ingress.kubernetes.io/proxy-body-size': '0',
      },
    }),
  );
  const roleRule = {
    bodySize: [(v) => !!new RegExp('(^\\d+[m|k|g]$)|(^0$)|(^$)').test(v) || i18nLocal.t('tip.size_body_rule')],
  };

  watch(
    () => props.job,
    (newVal) => {
      if (newVal && newVal.name) {
        obj.value = deepCopy(newVal);
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const state = reactive({
    valid: false,
  });

  const emit = defineEmits(['refresh']);
  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      await new Job(obj.value).updateJob();
      store.commit('SET_SNACKBAR', {
        text: i18nLocal.t('tip.update_success'),
        color: 'success',
      });
      emit('refresh');
    }
  };
</script>
