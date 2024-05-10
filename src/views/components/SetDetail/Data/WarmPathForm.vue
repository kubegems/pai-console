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
    icon="tabler:route-alt-left"
    :title="i18n.t('operate.add_c', [i18nLocal.t('tip.preload_path')])"
    :width="600"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.preload_path')])" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col>
              <v-textarea auto-grow label="Requirements" placeholder="/warm_up/dir" required />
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
  // import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  // import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref } from 'vue';

  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();
  const store = useStore();
  const i18n = useGlobalI18n();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const open = () => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });

  const reset = () => {
    state.dialog = false;
    form.value.resetValidation();
  };

  const form = ref<any>(void 0);
  const confirm = async () => {
    if (form.value.validate(true)) {
      reset();
    }
  };
</script>
