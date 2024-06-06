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
  <v-card outlined :style="{ height: '700px', overflowY: 'auto' }">
    <v-card-text class="pa-7">
      <div class="d-flex justify-center my-3">
        <div class="text-center">
          <img
            :src="useLogoImage(intro ? intro.annotations[`pai.kubegems.io/icon`] : '', intro ? intro.name : '')"
            :style="{ width: '150px' }"
          />

          <h3 class="mt-6 text-h6 text--primary">
            {{ intro.name || '' }}
          </h3>
        </div>
      </div>
      <v-divider />
      <div class="py-5">
        <h5 class="text-body-1 text--primary">{{ i18nLocal.t('tip.introduction') }}</h5>
        <h6 class="text-body-1 mb-5 text--secondary mt-2">
          {{ useDesc(intro ? intro.description : '', intro ? intro.name : '') }}
        </h6>
        <h5 class="text-body-1 text--primary">{{ i18nLocal.t('tip.image') }}</h5>
        <h6 class="text-body-1 mb-5 text--secondary mt-2">
          {{ intro ? intro.config.image : '' }}
        </h6>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { JobTemplate } from '../../../../api/jobtemplate';
  import { useDesc, useLogoImage } from '../../hooks/hook';
  import { useI18n } from '../../i18n';

  const i18nLocal = useI18n();

  withDefaults(
    defineProps<{
      intro?: JobTemplate;
    }>(),
    {
      intro: void 0,
    },
  );
</script>
