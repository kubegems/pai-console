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
  <v-card>
    <v-card-text class="pa-0 pl-2 pb-2">
      <BaseSubTitle class="pt-2 mb-1" :divider="false" :title="i18nLocal.t('tip.ai_model')">
        <template #action>
          <span class="text-body-2 kubegems__text mr-2"> {{ i18nLocal.t('tip.model_count') }} : {{ modelCount }} </span>
        </template>
      </BaseSubTitle>
      <v-text-field
        v-model="search"
        class="mr-4 my-2 ml-2"
        flat
        hide-details
        :label="i18nLocal.t('filter.model_name')"
        prepend-inner-icon="mdi-magnify"
        solo
        @keyup.enter="seareched"
      />
      <div class="mt-4">
        <FilterItems :tags="condition.tasks || []" title="Task" @search="filtered" />
      </div>
      <div class="mt-4">
        <FilterItems :tags="condition.frameworks || []" title="Framework" @search="filtered" />
      </div>
      <div class="mt-4">
        <FilterItems :tags="condition.licenses || []" title="License" @search="filtered" />
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { useQuery } from '@kubegems/extension/router';
  import { onMounted, ref, watch } from 'vue';

  import { AIRegistry } from '../../../../api/model';
  import { useI18n } from '../../i18n';
  import FilterItems from './FilterItems.vue';

  const props = withDefaults(
    defineProps<{
      modelCount?: number;
      registry?: string;
      kind?: string;
    }>(),
    {
      modelCount: 0,
      registry: undefined,
      kind: 'models',
    },
  );

  const i18nLocal = useI18n();
  const query = useQuery();
  const search = ref<string>('');

  const emit = defineEmits(['search', 'filter']);
  const seareched = () => {
    emit('search', search.value);
  };

  const filtered = (filter) => {
    emit('filter', filter);
  };

  const condition = ref<{ frameworks: string[]; licenses: string[]; tags: string[]; tasks: string[] }>({
    frameworks: [],
    licenses: [],
    tags: [],
    tasks: [],
  });
  const getModelStoreFilterCondition = async () => {
    condition.value = await new AIRegistry({ name: props.registry }).getSelector(props.kind);
  };

  watch(
    () => props.registry,
    async (newValue) => {
      if (!newValue) return;
      getModelStoreFilterCondition();
    },
    { immediate: true, deep: true },
  );

  watch(
    () => props.kind,
    async (newValue) => {
      if (!newValue) return;
      getModelStoreFilterCondition();
    },
    { deep: true },
  );

  onMounted(() => {
    search.value = query.value.search || '';
  });
</script>
