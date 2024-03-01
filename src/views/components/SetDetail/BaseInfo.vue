<template>
  <v-card flat>
    <v-card-title class="text-h6 primary--text">
      <div>
        <div class="float-left">
          {{ set ? set.name : '' }}
        </div>
      </div>
    </v-card-title>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.kind') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{ set ? set.kind : '' }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.mount') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{
          set ? set.annotations[`pai.kubegems.io/default-mount-path`] : ''
        }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.size') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{ set ? set.config.capacity : '' }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2"> {{ i18nLocal.t('tip.endpoint') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{ set ? set.status.host : '' }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2">Bucket </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{ set ? set.status.bucket : '' }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2">{{ i18nLocal.t('tip.last_update_at') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{
          set ? moment(set.updatedAt).format('lll') : ''
        }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <v-list-item two-line>
      <v-list-item-content class="kubegems__text">
        <v-list-item-title class="text-subtitle-2">{{ i18nLocal.t('tip.desc') }} </v-list-item-title>
        <v-list-item-subtitle class="text-body-2">{{ set ? set.description || '-' : '' }}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>

    <div class="py-4 px-3">
      <v-btn color="primary" depressed small @click="toMinioDownloadPage">
        <v-icon color="white" small> mdi-download </v-icon>
        {{ i18nLocal.t('tip.download_minio') }}
      </v-btn>
    </div>
  </v-card>
</template>

<script lang="ts" setup>
  import moment from 'moment';

  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Workspace } from '../../../api/workspace';
  import { useI18n } from '../i18n';

  withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();

  const toMinioDownloadPage = () => {
    window.open(`https://min.io/docs/minio/linux/reference/minio-mc.html#id2`);
  };
</script>
