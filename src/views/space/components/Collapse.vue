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
  <div :id="id" class="d-inline-block collapse">
    <!-- 无数据显示 -->
    <div v-if="visibleItems.length === 0" :class="{ [`mb-${emptyLineSpace}`]: emptyLineSpace > 0 }">
      {{ emptyText }}
    </div>

    <v-menu v-if="items.length" :close-delay="200" :close-on-content-click="false" max-height="350px" open-on-hover>
      <template #activator="{ on }">
        <v-flex v-on="on">
          <div v-for="(item, index) in visibleItems" :key="index" class="d-flex">
            <BaseIcon
              v-if="showLogo"
              class="mr-1"
              :color="config.theme.THEME_COLOR[color]"
              height="20px"
              :icon="icon"
              :style="{ marginTop: '2px' }"
              width="20px"
            />
            {{ item[itemValue] }}
            <span v-if="items.length > 1" :class="`text-body-2`" :style="{ marginTop: '2px' }">
              <abbr class="font-weight-medium">(+{{ items.length - 1 }})</abbr>
            </span>
          </div>
        </v-flex>
      </template>

      <v-card class="pa-2" flat>
        <div v-for="(item, index) in items" :key="index">
          <v-flex class="ma-1 text-body-2 text--primary collapse__chip d-flex" small>
            <BaseIcon class="mr-2" :color="config.theme.THEME_COLOR[color]" height="20px" :icon="icon" width="20px" />
            <abbr v-if="dataType === 'object'" class="font-weight-bold mr-1">
              {{ item[itemValue] }}
            </abbr>
            <slot :item="item">{{ item[itemText] }}</slot>
          </v-flex>
        </div>
      </v-card>
    </v-menu>
  </div>
</template>

<script lang="ts" setup>
  import config from '@kubegems/libs/constants/global';
  import { ref, watch } from 'vue';

  const props = withDefaults(
    defineProps<{
      chips?: any;
      color?: string;
      count?: number;
      delimiter?: string;
      emptyText?: string;
      id?: string;
      itemText?: string;
      itemValue?: string;
      icon?: string;
      emptyLineSpace?: number;
      all?: boolean;
      showLogo?: boolean;
    }>(),
    {
      chips: [],
      color: 'primary',
      count: 1,
      delimiter: '',
      emptyText: '-',
      id: '',
      itemText: 'text',
      itemValue: 'value',
      icon: undefined,
      emptyLineSpace: 0,
      all: false,
      showLogo: false,
    },
  );

  const dataType = ref<string>('');
  const items = ref<any>([]);
  const visibleItems = ref([]);
  const handleSetItems = (): void => {
    if (Array.isArray(props.chips)) {
      items.value = props.chips.map((item) => {
        if (typeof item === 'object') {
          return { ...item };
        } else {
          return {
            [props.itemText]: item,
            [props.itemValue]: item,
          };
        }
      });
      dataType.value = 'array';
    } else if (typeof props.chips === 'string') {
      const arr = Array.from(new Set(props.chips.split(props.delimiter)));
      items.value = arr.map((v) => {
        return {
          [props.itemText]: v,
          [props.itemValue]: v,
        };
      });
      dataType.value = 'string';
    } else {
      items.value = Object.keys(props.chips || {}).map((key) => {
        return {
          [props.itemText]: props.chips[key],
          [props.itemValue]: key,
        };
      });
      dataType.value = 'object';
    }
    visibleItems.value = props.all ? items.value.slice() : items.value.slice(0, props.count);
  };

  watch(
    () => props.chips,
    async (newValue) => {
      if (!newValue) return;
      handleSetItems();
    },
    { immediate: true },
  );
</script>

<style lang="scss" scoped>
  .collapse {
    position: relative;

    &__chip {
      word-break: break-all;
    }

    &__front {
      border-radius: 20px;
    }

    &__left {
      border-top-left-radius: 20px;
      border-bottom-left-radius: 20px;
      line-height: 26px;
    }

    &__right {
      border-radius: 20px;
      line-height: 26px;
      max-width: 520px;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: auto;
    }

    &__collapse {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      word-break: break-all;
    }

    &__icon {
      padding-top: 0;
      padding-bottom: 0;
      line-height: 26px;
    }
  }
</style>
