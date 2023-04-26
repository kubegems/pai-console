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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-powershell"
    :title="i18nLocal.t('tip.remote_shell')"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-card class="pa-0" flat>
        <v-card-text class="px-2 pt-0 pb-2">
          <v-card>
            <v-card-text class="pa-1">
              <v-flex class="float-left">
                <v-icon color="primary" left> mdi-console </v-icon>
              </v-flex>
              <v-flex class="text-subtitle-2 primary--text">{{ i18nLocal.t('tip.webshell') }}</v-flex>
              <v-flex class="text-caption"> {{ i18nLocal.t('tip.webshell_desc') }} </v-flex>
              <div class="kubegems__clear-float" />
            </v-card-text>
          </v-card>

          <v-card>
            <v-card-text class="pa-1">
              <v-flex class="float-left">
                <v-icon color="primary" left> mdi-ssh </v-icon>
              </v-flex>
              <v-flex class="text-subtitle-2 primary--text">{{ i18nLocal.t('tip.ssh') }}</v-flex>
              <v-flex class="text-caption"> {{ i18nLocal.t('tip.ssh_desc') }} </v-flex>
              <div class="kubegems__clear-float" />
            </v-card-text>
          </v-card>
        </v-card-text>
      </v-card>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { reactive } from 'vue';

  import { useI18n } from '../../../i18n';

  const i18nLocal = useI18n();

  const state = reactive({
    dialog: false,
  });

  const reset = () => {
    return;
  };

  const open = () => {
    state.dialog = true;
  };
  defineExpose({
    open,
  });
</script>
