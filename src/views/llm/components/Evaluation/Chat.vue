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
  <v-card outlined :style="{ height: `calc(100vh - ${130 * store.state.Scale}px)` }">
    <div class="chat">
      <div class="pa-4 d-flex chat__title">
        <img :src="getModelImage(getModelName().toLocaleLowerCase())" width="38" />
        <span class="ml-3 mt-1">
          {{ getModelName() }}
        </span>

        <v-spacer />

        <div class="mt-1 d-flex">
          <div>
            <BaseLogo
              class="mr-2"
              color="textPrimary"
              default-logo="none"
              :icon-name="getSku()"
              :ml="0"
              :mt="1"
              :width="20"
            />
          </div>
          <div :style="{ lineHeight: '30px' }">
            {{ getSku() }}
          </div>
        </div>
      </div>

      <v-divider />

      <div class="d-flex">
        <div class="chat__left">
          <div
            id="chatstream"
            class="chat__chat"
            :style="{ height: `calc(100vh - ${130 * store.state.Scale}px - 162px - 70px)`, overflowY: 'auto' }"
          >
            <template v-for="(item, index) in messageList">
              <div v-if="item.role === 'assistant'" :key="`a${index}`" class="d-flex">
                <div class="pa-3">
                  <div class="d-flex mb-1">
                    <v-avatar :size="46">
                      <img :src="getModelImage(getModelName().toLocaleLowerCase())" width="40" />
                    </v-avatar>
                    <div class="ml-3">
                      <div class="lightprimary rounded pa-3" :style="{ maxWidth: '60vw' }">
                        <div class="text-body-1">{{ item.content }}</div>
                      </div>
                    </div>
                  </div>
                  <v-btn
                    v-if="state.loading && index === messageList.length - 1"
                    color="error"
                    outlined
                    rounded
                    small
                    :style="{ marginLeft: '58px' }"
                    @click.stop="abort"
                  >
                    {{ i18nLocal.t('tip.stop_generate') }}
                  </v-btn>
                </div>
              </div>

              <div v-else :key="`u${index}`" class="d-flex justify-end">
                <div class="pa-3">
                  <div class="d-flex mb-1">
                    <div class="ml-3 text-right">
                      <div class="lightprimary rounded pa-3" :style="{ maxWidth: '60vw' }">
                        <div class="text-body-1">{{ item.content }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <v-btn
              v-if="!hasInstance || isInDelete"
              class="chat__stop"
              color="primary"
              outlined
              rounded
              @click.stop="createJob"
            >
              {{ i18nLocal.t('tip.loading_model') }}
            </v-btn>
            <div v-if="state.modelIniting && hasInstance && !isInDelete" class="d-flex chat__stop">
              <v-icon
                v-if="jobStatus !== 'Failed' || !jobPaused"
                :class="{
                  'kubegems__waiting-circle-flashing': true,
                  'mr-2': true,
                }"
                color="warning"
                :style="{ marginTop: '0px' }"
                size="24px"
                >mdi-refresh</v-icon
              >
              <span v-if="jobStatus === 'Failed' && jobPaused">
                {{ jobStatus }}
                <v-btn color="warning" small text @click.stop="reload">
                  {{ i18nLocal.t('tip.reload') }}
                </v-btn>
              </span>
              <span v-else>
                {{ i18nLocal.t('tip.model_init') }}
              </span>
            </div>
          </div>

          <v-divider />

          <form class="d-flex align-center pa-4" :style="{ position: 'relative' }" @submit.prevent>
            <v-textarea
              v-model.trim="message"
              auto-grow
              class="my-0"
              flat
              hide-details
              :placeholder="i18nLocal.t('tip.enter_to_send')"
              required
              solo
              @keydown.enter.prevent
              @keyup.enter="sendMessage"
            >
              <template #append>
                <v-btn icon :loading="state.loading" @click.stop="sendMessage">
                  <v-icon size="22" color="primary">mdi-send</v-icon>
                </v-btn>
              </template>
            </v-textarea>
          </form>
        </div>
        <div>
          <v-divider vertical />
        </div>
        <div class="chat__chat chat__right">
          <div v-if="hasInstance && !isInDelete" class="pa-4">
            <v-btn class="my-2 mr-2" color="warning" outlined @click.stop="stopJob">
              {{ i18n.t('operate.stop') }}
            </v-btn>
          </div>
          <div class="pa-4">
            {{ i18nLocal.t('tip.test_params') }}
          </div>
          <div class="pa-4">
            <span>{{ i18nLocal.t('tip.temperature') }}</span>
            <v-slider
              v-model.number="params.temperature"
              :class="`align-center clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              :max="1.5"
              :min="0.01"
              :step="0.01"
            >
              <template #append>
                <v-text-field v-model.number="params.temperature" class="mt-0 pt-0" style="width: 60px" type="number" />
              </template>
            </v-slider>

            <span>{{ i18nLocal.t('tip.top_p') }}</span>
            <v-slider
              v-model.number="params.top_p"
              :class="`align-center clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              :max="1.0"
              :min="0.01"
              :step="0.01"
            >
              <template #append>
                <v-text-field v-model.number="params.top_p" class="mt-0 pt-0" style="width: 60px" type="number" />
              </template>
            </v-slider>

            <span>{{ i18nLocal.t('tip.max_token') }}</span>
            <v-slider
              v-model.number="params.max_tokens"
              :class="`align-center clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
              :max="2048"
              :min="1"
              :step="1"
            >
              <template #append>
                <v-text-field v-model.number="params.max_tokens" class="mt-0 pt-0" style="width: 60px" type="number" />
              </template>
            </v-slider>

            <div class="pa-4 chat__btn">
              <v-btn block color="error" outlined @click.stop="clearHistory">
                {{ i18nLocal.t('tip.clear_chat') }}
              </v-btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { getModelImage } from '@kubegems/extension/icon/helpers';
  import { useStore } from '@kubegems/extension/store';
  import { gpuFilterCondition } from '@kubegems/libs/utils/gpu';
  import { sleep } from '@kubegems/libs/utils/helpers';
  import AbortController from 'abort-controller';
  import { computed, onMounted, reactive, ref, watch } from 'vue';
  import { useRequest } from 'vue-request';

  import { Job, Role } from '../../../../api/job';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
      llmJob?: Job;
    }>(),
    {
      job: void 0,
      llmJob: void 0,
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();
  const i18n = useGlobalI18n();

  const address = computed(() => {
    const [role] = props.job?.status?.roles || [];
    if (role) {
      const [port] = role.ports;
      return port?.access?.host || '';
    }
    return '';
  });

  const state = reactive({
    loading: false,
    modelIniting: true,
  });

  const fetchData = async (url: string, requestOptions: { [key: string]: any } = { method: 'GET' }) => {
    return fetch(url, requestOptions)
      .then((response) => {
        if (!response.ok) {
          state.modelIniting = true;
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then((data) => {
        return data;
      });
  };

  const getResources = (role: Role, type: string): { [key: string]: string } => {
    const match = new RegExp('.*-S(\\d+)\\..*').exec(role.sku);
    const sku = role.skuDetails?.resources?.find((res) => {
      if (type === 'gpu') return gpuFilterCondition(res);
      return res.resourceName.indexOf(type) > -1;
    });
    return sku
      ? sku.resourceName === 'volcano.sh/vgpu-memory'
        ? (parseInt(match?.[1] || '0') / 100).toFixed(1)
        : sku.resourceQuantity
      : '';
  };

  const getSku = () => {
    const role = props.llmJob?.config?.roles?.[0];
    const count = getResources(role, 'gpu');
    const sku = role?.skuDetails?.resources?.find((r) => gpuFilterCondition(r));
    if (count) return `${sku?.name || '-'}`;
    return '';
  };

  const model = ref('');
  const getModels = async () => {
    const data = await fetchData(`${address.value}/v1/models`);
    const [_model] = data.data;
    model.value = _model.id || '';
    state.modelIniting = false;
    if (_cancel) _cancel();
  };

  const emit = defineEmits(['reload', 'stop', 'create']);

  const stopJob = () => {
    if (hasInstance.value) emit('stop');
  };

  const createJob = () => {
    emit('create');
  };

  const reload = () => {
    emit('reload');
  };

  const hasInstance = computed(() => {
    return Boolean(props.job?.name);
  });

  const isInDelete = computed(() => {
    return Boolean(props.job?.deletedAt);
  });

  const jobStatus = computed(() => {
    return props.job?.status?.state?.phase || '';
  });

  const jobPaused = computed(() => {
    return props.job?.config?.paused || false;
  });

  const getModelName = () => {
    return JSON.parse(props.llmJob?.annotations?.[`pai.kubegems.io/job-template-values`] || '{}')?.train?.model || '';
  };

  type cancelHandle = () => void;
  let _cancel: cancelHandle = void 0;
  watch(
    () => props.job,
    (newVal) => {
      if (newVal && newVal?.status?.state?.phase === 'Running') {
        if (_cancel) _cancel();
        const { cancel } = useRequest(getModels, {
          pollingInterval: 1000 * 30,
        });
        _cancel = cancel;
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  onMounted(() => {
    if (_cancel) _cancel();
  });

  const goToBottom = () => {
    const container: any = document.getElementById('chatstream');
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  };

  const controller = ref<any>(void 0);
  const signal = ref<any>(void 0);

  const messageList = ref<any>([]);
  const message = ref('');
  const params = reactive({
    temperature: 0.95,
    top_p: 0.7,
    max_tokens: 512,
  });
  const sendMessage = async () => {
    if (props.job?.status?.state?.phase !== 'Running' || state.loading || !message.value) return;
    messageList.value.push({
      role: 'user',
      content: message.value,
    });
    await sleep(200);
    goToBottom();
    const body = {
      model: model.value,
      messages: messageList.value,
      stream: true,
      temperature: params.temperature,
      top_p: params.top_p,
      max_tokens: params.max_tokens,
    };
    message.value = '';
    state.loading = true;

    controller.value = new AbortController();
    signal.value = controller.value.signal;

    fetch(`${address.value}/v1/chat/completions`, {
      method: 'POST',
      body: JSON.stringify(body),
      signal: signal.value,
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const reader = response?.body?.getReader();
        while (true) {
          const { done, value } = (await reader?.read()) as any;
          if (done) break;
          let result = new TextDecoder().decode(value);

          const dataJsonStrArr = result.split('data: ')?.filter((item) => item.trim() !== '') || [];

          dataJsonStrArr?.forEach(async (d) => {
            if (d.startsWith('[DONE]')) {
              state.loading = false;
            } else {
              const data = JSON.parse(d.replace('data: ', ''));
              const [_message] = data.choices || [];
              if (_message) {
                if (_message.delta.role) messageList.value.push(_message.delta);
                else {
                  if (_message.finish_reason != 'stop')
                    messageList.value[messageList.value.length - 1].content += _message.delta.content;
                }
                await sleep(200);
                goToBottom();
              }
            }
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const abort = () => {
    controller.value?.abort();
    state.loading = false;
  };

  const clearHistory = () => {
    messageList.value = [];
  };
  defineExpose({
    clearHistory,
  });
</script>

<style lang="scss" scoped>
  .chat {
    position: relative;

    &__form {
      position: fixed;
      bottom: 0;
      width: 100%;
    }

    &__title {
      line-height: 30px;
    }

    &__stop {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
    }

    &__chat {
      position: relative;
    }

    &__left {
      width: 75vw;
    }

    &__right {
      width: 25vw;
    }

    &__btn {
      width: 100%;
      position: absolute;
      bottom: 12px;
      margin-left: -16px;
    }
  }
</style>
