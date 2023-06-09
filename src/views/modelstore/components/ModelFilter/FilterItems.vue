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
    <div class="filter__title text-subtitle-2">{{ title }}</div>
    <div>
      <v-text-field
        v-if="state.searchShow"
        v-model="search"
        class="mr-4 my-2 ml-2"
        dense
        flat
        hide-details
        :label="`${title}${i18nLocal.t('tip.name')}`"
        prepend-inner-icon="mdi-magnify"
        solo
        @keyup="searched"
      />

      <v-chip v-if="tagHide" class="ml-3 my-1 kubegems__pointer" color="primary" small @click="clearSelect">
        <v-avatar v-if="title !== 'Framework' || hasLogo(tagHide)" left>
          <BaseLogo
            class="filter__logo"
            :default-logo="title.toLowerCase()"
            :icon-name="getLogo(tagHide)"
            :ml="0"
            :width="18"
          />
        </v-avatar>
        {{ tagHide }}
      </v-chip>
      <v-chip-group v-model="tagIndex" active-class="primary" class="px-3" column @change="tagChanged">
        <v-chip v-for="tag in state.searchShow ? tagsCopy : shortTags" :key="tag" class="my-1" small>
          <v-avatar v-if="title !== 'Framework' || hasLogo(tag)" left>
            <BaseLogo
              class="filter__logo"
              :default-logo="title.toLowerCase()"
              :icon-name="getLogo(tag)"
              :ml="0"
              :width="18"
            />
          </v-avatar>
          {{ tag }}
        </v-chip>
      </v-chip-group>
      <v-chip
        v-if="orderedTags && orderedTags.length > 10"
        color="primary mx-3"
        small
        @click="state.searchShow = !state.searchShow"
      >
        <span v-if="state.searchShow">
          <v-icon small>mdi-chevron-double-up</v-icon>
        </span>
        <span v-else> + {{ orderedTags.length - 10 }}</span>
      </v-chip>
    </div>
    <div v-if="!tags || (orderedTags && orderedTags.length === 0)" class="filter__null">
      {{ i18n.t('data.no_data') }}
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { MODEL_FRAMEWORK } from '@kubegems/libs/constants/resource';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { ComputedRef, computed, reactive, ref, watch } from 'vue';

  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      title?: string;
      tags?: string[];
    }>(),
    {
      title: '',
      tags: undefined,
    },
  );

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const query = useQuery();
  const state = reactive({
    searchShow: false,
  });

  const search = ref<string>('');
  const tagsCopy = ref<string[]>([]);
  const orderedTags = ref<string[]>([]);
  const tagIndex = ref<number>(undefined);
  const tagHide = ref('');
  const orderIndex = ['pytorch', 'tensorflow', 'transformers', 'onnx'];

  const shortTags: ComputedRef<string[]> = computed(() => {
    return orderedTags.value.slice(0, 10);
  });

  const searched = (): void => {
    if (search.value) {
      tagsCopy.value = orderedTags.value.filter((t) => {
        return t.toLowerCase().indexOf(search.value.toLowerCase()) > -1;
      });
    } else {
      tagsCopy.value = deepCopy(orderedTags.value.slice(0, 100));
    }
  };

  const emit = defineEmits(['search']);
  const tagChanged = (): void => {
    const t = tagsCopy.value[tagIndex.value];
    const index = orderedTags.value.indexOf(t);
    if (index && index >= 10) {
      tagHide.value = orderedTags.value[index];
      tagIndex.value = -1;
    } else {
      tagHide.value = '';
    }

    emit('search', { [props.title.toLowerCase()]: index > -1 ? orderedTags.value[index] : null });
  };

  const clearSelect = (): void => {
    tagIndex.value = -1;
    tagChanged();
  };

  const getLogo = (tag: string): string => {
    if (props.title === 'Tags') {
      return 'tag';
    }
    if (props.title === 'License') {
      return 'license';
    }
    return tag;
  };

  const hasLogo = (tag: string): boolean => {
    return MODEL_FRAMEWORK.some((i) => {
      return tag.toLowerCase().indexOf(i) > -1;
    });
  };

  watch(
    () => props.tags,
    async (newValue) => {
      if (!newValue) return;
      orderedTags.value = [];
      newValue.forEach((t) => {
        const index = orderIndex.findIndex((i) => {
          return t.indexOf(i) > -1;
        });
        if (index > -1) {
          orderedTags.value.splice(index, 0, t);
        } else {
          orderedTags.value.push(t);
        }
      });
      tagsCopy.value = deepCopy(orderedTags.value.slice(0, 100));
      const tag = query.value.tags;
      const index = orderedTags.value.findIndex((t) => {
        return t === tag;
      });
      if (index > -1) {
        tagHide.value = tag;
        tagIndex.value = tagsCopy.value.indexOf(tag);
      }
    },
    { immediate: true, deep: true },
  );
</script>

<style lang="scss" scoped>
  .filter {
    &__title {
      font-size: 16px;
      margin-left: 12px;
      margin-top: 12px;
    }

    &__null {
      text-align: center;
      height: 130px;
      line-height: 130px;
    }

    &__logo {
      margin-top: 2px;
    }
  }
</style>
