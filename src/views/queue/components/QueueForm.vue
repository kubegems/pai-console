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
    icon="mdi-human-queue"
    :title="i18n.t('operate.add_c', [i18n.t('resource.queue')])"
    :width="500"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.basic')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="12">
              <v-autocomplete
                v-model="obj.name"
                color="primary"
                hide-selected
                :items="tenantItems"
                :label="i18nLocal.t('tip.queue_name')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.name"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { name, required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Queue } from '../../../api/queue';
  import { Region } from '../../../api/region';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      region?: Region;
    }>(),
    {
      region: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    dialog: false,
    valid: false,
  });

  const obj = ref<Queue>(new Queue());
  const objRules = {
    name: [required, name],
  };

  const tenantItems = ref([]);
  const open = (): void => {
    tenantItems.value = store.state.TenantStore.map((t) => {
      return { text: t.TenantName, value: t.TenantName };
    });
    state.dialog = true;
  };
  const init = async (item: Queue): Promise<void> => {
    obj.value = await new Queue(item).getQueue();
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      obj.value.region = props.region.name;
      await new Queue(obj.value).addQueue();
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.resetValidation();
    obj.value = new Queue();
  };
</script>
