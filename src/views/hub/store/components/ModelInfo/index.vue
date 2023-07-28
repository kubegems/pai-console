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
  <div :style="{ height: `${height}px`, overflowY: 'auto' }">
    <v-card
      v-if="item.annotations && item.annotations['recommendation-comment']"
      :class="{ 'mb-3': true, 'mt-3': noVersion }"
      color="success"
      dark
      flat
    >
      <v-card-title>
        <span class="text-body-1 font-weight-medium">{{ i18nLocal.t('tip.platform_recomment') }}</span>
      </v-card-title>

      <v-card-text class="text-subtitle-2 font-weight-medium">
        {{ `"${item.annotations ? item.annotations['recommendation-comment'] : ''}"` }}
      </v-card-text>
    </v-card>
    <v-card flat>
      <v-card-text class="pt-7 px-7">
        <div class="d-flex justify-center my-3">
          <div class="text-center" :style="{ wordBreak: 'break-all' }">
            <BaseLogo default-logo="model" :icon-name="query.registry" :width="100" />
            <h3 class="text-h6 font-weight-medium primary--text">
              {{ params.name }}
            </h3>
            <VersionSelect v-if="!noVersion" v-model="version" :versions="manifestItems" />
          </div>
        </div>
        <v-divider />
        <div class="py-5">
          <div>
            <div class="float-left model__rate">
              <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.user_comment') }}</h5>
              <h6 class="text-body-2 mb-3 model__rate__div">
                <div class="float-left model__rate__div__fraction mr-3">
                  {{ item && item.rating ? item.rating.rating.toFixed(1) : 0 }}
                </div>
                <div class="float-left">
                  <v-rating
                    background-color="orange lighten-3"
                    class="model__rate__div__star"
                    color="orange"
                    dense
                    half-increments
                    readonly
                    small
                    :value="item && item.rating ? item.rating.rating : 0"
                  />
                  <div class="text-caption">
                    {{ item && item.rating ? item.rating.count : 0 }}{{ i18nLocal.t('tip.comment') }}
                  </div>
                </div>
                <div class="kubegems__clear-float" />
              </h6>
            </div>
            <div class="float-left model__rate">
              <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.platform_recomment') }}</h5>
              <h6 class="text-body-2 mb-2">
                <div :class="`float-left model__rate__div__recommend mr-3 ${getMarginLeft(item)}`">
                  <div>
                    <v-icon
                      v-if="item.annotations && parseInt(item.annotations['recommendation-score'] || '0') >= 80"
                      class="mt-n1"
                      color="error"
                    >
                      mdi-fire
                    </v-icon>
                    {{ item.annotations ? item.annotations['recommendation-score'] : 0 }}
                  </div>
                </div>
              </h6>
            </div>
            <div class="kubegems__clear-float" />
          </div>
          <h5
            v-if="item.metadata && item.metadata.tags && item.metadata.tags.length > 0"
            class="text-subtitle-1 kubegems__text"
          >
            Tag
          </h5>
          <h6 class="text-body-2 mb-3">
            <v-chip v-for="(tag, index) in item.metadata ? item.metadata.tags : []" :key="index" class="ma-1" small>
              <v-avatar v-if="hasLogo(tag)" left>
                <BaseLogo class="model__logo" default-logo="tag" :icon-name="tag" :ml="0" :width="18" />
              </v-avatar>
              {{ tag }}
            </v-chip>
          </h6>
          <h5 class="text-subtitle-1 kubegems__text">{{ i18n.t('resource.type') }}</h5>
          <h6 class="text-body-2 mb-3">
            <BaseCollapseChips
              id="m_kind"
              :chips="item.metadata ? item.metadata.kind || [] : []"
              icon="mdi-label"
              single-line
            />
          </h6>
          <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.library') }}</h5>
          <h6 class="text-body-2 mb-3">
            <BaseCollapseChips
              id="m_framework"
              :chips="item.metadata ? item.metadata.framework || [] : []"
              icon="mdi-label"
              single-line
            />
          </h6>
          <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.task_type') }}</h5>
          <h6 class="text-body-2 mb-3">
            <BaseCollapseChips
              id="m_task"
              :chips="item.metadata ? item.metadata.task || [] : []"
              icon="mdi-label"
              single-line
            />
          </h6>
          <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.protocol') }}</h5>
          <h6 class="text-body-2 mb-3">
            <BaseCollapseChips
              id="m_license"
              :chips="item.metadata ? item.metadata.license || [] : []"
              icon="mdi-label"
              single-line
            />
          </h6>
          <h5 class="text-subtitle-1 kubegems__text">{{ i18nLocal.t('tip.publish_status') }}</h5>
          <h6 class="text-body-2 mb-3">
            <v-icon color="success" left small>mdi-check-circle</v-icon>{{ i18nLocal.t('tip.published') }}
          </h6>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { MODEL_FRAMEWORK } from '@kubegems/libs/constants/resource';
  import { ComputedRef, computed, onMounted, ref, watch } from 'vue';

  import { HubRepository, HubRepositoryManifest } from '../../../../../api/hub';
  import { useI18n } from '../../i18n';
  import VersionSelect from './VersionSelect.vue';

  withDefaults(
    defineProps<{
      item?: HubRepository;
      noVersion?: boolean;
    }>(),
    {
      item: () => new HubRepository(),
      noVersion: false,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();
  const query = useQuery();
  const params = useParams();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 148) / store.state.Scale).toString());
  });

  const hasLogo = (tag: string): boolean => {
    return MODEL_FRAMEWORK.some((i) => {
      return tag.toLowerCase().indexOf(i) > -1;
    });
  };

  const emit = defineEmits(['refresh', 'selcetVersion']);
  const refresh = (): void => {
    emit('refresh');
  };

  const manifestItems = ref<HubRepositoryManifest[]>([]);
  const getManifest = async () => {
    const _data = await new HubRepositoryManifest().getManifestList(query.value.project, query.value.repository, {
      limit: 500,
      continue: '',
    });
    manifestItems.value = _data.items;
    if (_data.items.length > 0) emit('selcetVersion', _data.items[0].name);
  };

  onMounted(() => {
    getManifest();
  });

  defineExpose({
    refresh,
  });

  const getMarginLeft = (item: HubRepository): string => {
    if (item.annotations && parseInt(item.annotations['recommendation-score'] || '0') >= 80) {
      return '';
    }
    if (item.annotations && parseInt(item.annotations['recommendation-score'] || '0') >= 10) {
      return 'ml-5';
    }
    return 'ml-6';
  };

  const version = ref<string>('');
  watch(
    () => version,
    async (newValue) => {
      if (!newValue) return;
      emit('selcetVersion', newValue);
    },
    { immediate: true, deep: true },
  );
</script>

<style lang="scss" scoped>
  .model {
    &__rate {
      width: 50%;

      &__div {
        line-height: 40px;

        &__fraction {
          font-weight: bold;
          font-size: 20px;
        }

        &__recommend {
          font-weight: bold;
          font-size: 20px;
          line-height: 40px;
        }

        &__star {
          line-height: 20px;
        }
      }
    }

    &__logo {
      margin-top: 2px;
    }
  }
</style>
