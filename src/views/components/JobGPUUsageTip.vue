<template>
  <v-menu
    :close-delay="200"
    :close-on-content-click="false"
    max-width="200px"
    min-width="150px"
    nudge-bottom="5px"
    offset-y
    open-on-hover
    :origin="`${top ? 'bottom center' : 'top center'}`"
    right
    :top="top"
    transition="scale-transition"
  >
    <template #activator="{ on }">
      <span class="kubegems__pointer kubegems__attach-position" v-on="on">
        <slot name="trigger" />
      </span>
    </template>
    <v-card flat width="100%">
      <v-flex class="text-body-1 text-center text--primary py-2 d-flex justify-center font-weight-medium">
        <BaseIcon
          class="mr-1"
          color="rgba(0,0,0,0.87)"
          height="20px"
          icon="tabler:cpu-2"
          :style="{ marginTop: '1px' }"
          width="20px"
        />
        <span>{{ i18nLocal.t('tip.gpu_usage') }}</span>
      </v-flex>
      <v-divider />
      <v-list class="pa-0 kubegems__tip" dense>
        <v-list-item>
          <v-list-item-content>
            <v-list-item class="float-left pa-0" two-line>
              <v-list-item-content class="py-0">
                <v-list-item-title> {{ i18nLocal.t('tip.24_gpu_avg_usage') }} </v-list-item-title>

                <v-list-item-content class="text-body-2 text--secondary kubegems__break-all">
                  {{ gpu.min }}
                </v-list-item-content>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-content>
        </v-list-item>

        <v-divider />
      </v-list>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
  import { useI18n } from './i18n';

  withDefaults(
    defineProps<{
      top?: boolean;
      gpu?: { [key: string]: number };
    }>(),
    {
      top: false,
      gpu: () => ({}),
    },
  );

  const i18nLocal = useI18n();
</script>
