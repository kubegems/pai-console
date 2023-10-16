<template>
  <div class="mr-2 my-1">
    <div class="success white--text float-left collapse__left text-caption">
      <div
        :class="`${color} pl-2 pr-1 collapse__front ${collapse ? 'collapse__collapse' : ''}`"
        :style="{ maxWidth: collapse ? `${collapse - 50}px` : '' }"
      >
        <v-icon v-if="icon" class="mr-1" color="white" small> {{ icon }} </v-icon>
        <strong class="mr-1"> {{ val }} </strong>
      </div>
    </div>
    <div class="success white--text float-left collapse__right text-caption px-2">
      <strong v-if="count"> {{ text }} * {{ count }} </strong>
      <strong v-else> {{ text }} </strong>
      <slot name="action" />
    </div>
    <div class="kubegems__clear-float" />
  </div>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      collapse?: number;
      icon?: string;
      color?: string;
      count?: number;
      text?: string;
      val?: string;
    }>(),
    {
      collapse: 0,
      icon: undefined,
      color: 'primary',
      count: 1,
      text: '',
      val: '',
    },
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
      line-height: 22px;
    }

    &__right {
      border-top-right-radius: 20px;
      border-bottom-right-radius: 20px;
      line-height: 22px;
      max-width: 350px;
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
  }
</style>
