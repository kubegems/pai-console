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
    icon="mdi-folder"
    :title="i18nLocal.t('operate.view_c', [title])"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-list>
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-title>
              {{ i18nLocal.t('tip.host') }}
              <v-btn color="primary" icon small @click="openNewTab">
                <v-icon small>mdi-open-in-new</v-icon>
              </v-btn>
            </v-list-item-title>
            <v-list-item-subtitle class="mt-1">{{ set.status.host }}</v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-title>{{ i18nLocal.t('tip.username') }}</v-list-item-title>
            <v-list-item-subtitle class="mt-1">
              {{ set.status.username }}
              <v-btn color="primary" icon small @click="copyed('username')">
                <v-icon small> mdi-content-copy</v-icon>
              </v-btn>
              <input id="username" type="hidden" :value="set.status.username" />
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
        <v-list-item two-line>
          <v-list-item-content class="py-2">
            <v-list-item-title>
              {{ i18nLocal.t('tip.password') }}
              <v-btn color="primary" icon small @click="state.pwdShow = !state.pwdShow">
                <v-icon small>{{ state.pwdShow ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
              </v-btn>
            </v-list-item-title>
            <v-list-item-subtitle class="mt-1">
              {{ state.pwdShow ? set.status.password || '-' : '****************' }}
              <v-btn color="primary" icon small @click="copyed('password')">
                <v-icon small> mdi-content-copy</v-icon>
              </v-btn>
              <input id="password" type="hidden" :value="set.status.password" />
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Set } from '../../api/base';
  import { useI18n } from './i18n';

  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    pwdShow: false,
  });

  const reset = () => {
    state.dialog = false;
  };

  const open = (): void => {
    state.dialog = true;
  };

  const title = ref('');
  const set = ref<Set>(new Set());
  const init = (item: Set, _title: string): void => {
    set.value = item;
    title.value = _title;
  };

  const openNewTab = () => {
    window.open(`http://${set.value.status.host}`);
  };

  const copyed = async (id: string): Promise<void> => {
    let text = (document.getElementById(id) as HTMLInputElement).value;
    await navigator.clipboard?.writeText(text);
    store.commit('SET_SNACKBAR', {
      text: i18nLocal.t('tip.copyed'),
      color: 'success',
    });
  };

  defineExpose({
    open,
    init,
  });
</script>

<style lang="scss" scoped>
  .v-list--two-line .v-list-item,
  .v-list-item--two-line {
    min-height: 48px;
  }
</style>
