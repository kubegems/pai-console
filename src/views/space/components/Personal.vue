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
  <div
    id="workspace__set"
    class="card"
    :style="{ height: `calc((100vh - 164px) / ${store.state.Scale})`, overflowY: 'auto', overflowX: 'hidden' }"
  >
    <v-row v-scroll:#workspace__set="_.debounce(scrolled, 50)" class="mt-3">
      <v-col v-for="(item, index) in pagination.items" :key="index" class="pt-0" cols="3">
        <SetCard
          :key="item.key || `workspace_${index}`"
          apply-for="self"
          :item="item"
          kind="workspace"
          @editSet="editWorkspaceset"
          @removeSet="removeWorkspaceset"
          @toDetail="toDetail"
        />
      </v-col>
      <v-col class="pt-0" cols="3">
        <v-hover #default="{ hover }">
          <v-card
            class="kubegems__full-height kubegems__pointer"
            :elevation="hover ? 5 : -1"
            min-height="233"
            outlined
            @click="createWorkspaceset"
          >
            <v-card-text class="pa-0 kubegems__full-height">
              <v-list-item class="kubegems__full-height" three-line>
                <v-list-item-content>
                  <div block class="text-h6 primary--text text-center">
                    <v-icon class="mt-n1" color="primary">mdi-plus-box</v-icon>
                    {{ i18n.t('operate.create_c', [i18nLocal.t('resource.workspace')]) }}
                  </div>
                </v-list-item-content>
              </v-list-item>
            </v-card-text>
          </v-card>
        </v-hover>
      </v-col>
    </v-row>

    <div v-if="state.loading" class="my-3 py-2 text-center card__scroll__loading">
      <BaseDropProgress :progress="config.layout.PLATFORM" />
    </div>

    <v-btn
      bottom
      class="card__top"
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="createWorkspaceset"
    >
      <v-icon>mdi-plus</v-icon>
    </v-btn>

    <v-btn
      v-if="offsetTop"
      bottom
      class="card__top_s"
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="goToTop"
    >
      <v-icon>mdi-chevron-double-up</v-icon>
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import _ from 'lodash';
  import { reactive, ref, watch } from 'vue';

  import { Workspace } from '../../../api/workspace';
  import SetCard from '../../components/SetCard.vue';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      items?: Workspace[];
    }>(),
    {
      items: () => [],
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  let pagination: Pagination<Workspace> = reactive<Pagination<Workspace>>({
    page: 1,
    size: 30,
    pageCount: 0,
    items: [],
    search: '',
  });

  watch(
    () => props.items,
    (newValue) => {
      if (newValue) pagination.items = newValue;
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const emit = defineEmits(['edit', 'remove', 'detail', 'load', 'create']);

  const createWorkspaceset = () => {
    emit('create');
  };

  const editWorkspaceset = (item: Workspace): void => {
    emit('edit', item);
  };

  const removeWorkspaceset = (item: Workspace): void => {
    emit('remove', item);
  };

  const offsetTop = ref<number>(0);
  const state = reactive({
    loading: false,
  });
  const scrolled = async (e): Promise<void> => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document.getElementById('workspace__set').clientHeight >= e.target.scrollHeight - 10) {
      if (pagination.pageCount <= pagination.page) return;
      pagination.page += 1;
      state.loading = true;
      emit('load', pagination.page, pagination.size, true);
      state.loading = false;
    }
  };

  const goToTop = () => {
    const container = document.getElementById('workspace__set');
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const toDetail = (item: Workspace) => {
    emit('detail', item);
  };
</script>

<style lang="scss" scoped>
  .card {
    position: relative;

    &__linear {
      position: absolute;
      left: 0;
      bottom: 0;
    }

    &__title {
      word-break: break-word;
      white-space: break-spaces;
      font-weight: bold;
      min-height: 38px;
      max-height: 57px;
    }

    &__top {
      bottom: 75px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__top_s {
      bottom: 130px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__scroll {
      &__loading {
        position: relative;
        height: 70px;
      }
    }

    &__desc {
      line-height: 24px;
    }

    &__content {
      max-height: 82px;
      overflow: auto;
      white-space: normal;
      word-break: break-word;
      font-size: 15px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 22px;
    }
  }
</style>
