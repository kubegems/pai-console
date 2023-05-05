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
  <v-menu
    v-model="state.menu"
    bottom
    :close-on-content-click="false"
    left
    nudge-top="20"
    offset-y
    origin="top center"
    transition="scale-transition"
  >
    <template #activator="{ on }">
      <v-autocomplete
        v-model="command"
        color="primary"
        hide-no-data
        hide-selected
        :items="commandItems"
        :label="i18nLocal.t('tip.command')"
        multiple
        :no-data-text="i18n.t('data.no_data')"
        v-on="on"
      >
        <template #selection="{ item }">
          <v-chip close close-icon="mdi-close-circle" color="primary" small @click:close="removeCommand(item)">
            {{ item.text }}
          </v-chip>
        </template>
      </v-autocomplete>
    </template>
    <v-card>
      <v-card-text class="pa-2">
        <BaseSubTitle :title="i18nLocal.t('tip.command')" />
        <div class="px-2">
          <v-textarea v-model.trim="commandStr" auto-grow hide-details :label="i18nLocal.t('tip.command')" required />
        </div>
      </v-card-text>
      <v-card-title class="pa-0">
        <v-spacer />
        <v-btn class="mr-2 mb-2" color="primary" dark right small text @click="addCommand">
          {{ i18n.t('operate.confirm') }}
        </v-btn>
      </v-card-title>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { reactive, ref, watch } from 'vue';

  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();

  const props = withDefaults(
    defineProps<{
      value: string[];
    }>(),
    {
      value: undefined,
    },
  );

  const state = reactive({
    menu: false,
  });

  const command = ref<string[]>([]);
  const commandItems = ref([]);
  const commandStr = ref<string>('');
  const emit = defineEmits(['input', 'change']);
  const addCommand = (): void => {
    const commands = commandStr.value.split(new RegExp('[ \\n]', 'g'));
    if (commands?.length > 0) {
      command.value = commands;
      commandItems.value = command.value.map((c) => {
        return { text: c, value: c };
      });
    }
    state.menu = false;
    emit('input', command.value);
    emit('change', command.value);
  };

  const removeCommand = (item: { text: string; value: string }): void => {
    const index = command.value.indexOf(item.value);
    if (index > -1) command.value.splice(index, 1);
    const itemIndex = commandItems.value.findIndex((c) => {
      return c.value === item.value;
    });
    if (itemIndex > -1) commandItems.value.splice(itemIndex, 1);
    commandStr.value = command.value.join(' ');
    emit('input', command.value);
    emit('change', command.value);
  };

  watch(
    () => props.value,
    (newValue) => {
      if (newValue) {
        command.value = newValue;
        commandItems.value = newValue.map((c) => {
          return { text: c, value: c };
        });
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>
