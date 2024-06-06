<template>
  <v-hover #default="{ hover }">
    <v-card class="mx-auto pa-3" :elevation="hover ? 5 : 0" flat height="100%">
      <v-menu v-if="item.creator === store.state.User.Username" left>
        <template #activator="{ on }">
          <v-btn class="float-right" icon>
            <v-icon color="primary" small v-on="on"> mdi-cog </v-icon>
          </v-btn>
        </template>
        <v-card>
          <v-card-text class="pa-2">
            <v-flex v-if="!inited">
              <v-btn color="primary" small text @click="initCodeset(item)">
                {{ i18nLocal.t('operate.init') }}
              </v-btn>
            </v-flex>
            <v-flex>
              <v-btn color="primary" small text @click="editCodeset(item)">
                {{ i18n.t('operate.edit') }}
              </v-btn>
            </v-flex>
            <v-flex>
              <v-btn color="error" small text @click="removeCodeset(item)">
                {{ i18n.t('operate.delete') }}
              </v-btn>
            </v-flex>
          </v-card-text>
        </v-card>
      </v-menu>
      <div class="text-h6 primary--text">
        {{ item.displayName || item.name }}
      </div>
      <div class="mb-1 text-caption">
        {{ item.config ? item.config.addr || '-' : '-' }}
      </div>
      <div class="mb-2 text-caption">
        {{ moment(item.updatedAt).format('YYYY-MM-DD HH:mm:ss') }} By {{ item.creator }}
      </div>
      <v-divider />
      <v-list-item class="px-0" three-line>
        <v-list-item-avatar class="primary--text mb-0" size="80" tile>
          <BaseLogo icon-name="mdi:git" :width="70" />
        </v-list-item-avatar>
        <v-list-item-content class="card__content">
          {{ item.description }}
        </v-list-item-content>
      </v-list-item>

      <v-card-actions class="px-0">
        <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd">
          <v-icon color="orange" small>mdi-source-branch</v-icon>
          Branch: {{ item.config ? item.config.branch : '-' }}
          <span class="mx-2" />
        </v-list-item-subtitle>
        <v-spacer />
        <v-spacer />
      </v-card-actions>
    </v-card>
  </v-hover>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import moment from 'moment';

  import { Codeset } from '../../../api/codeset';
  import { Template } from '../../../api/template';
  import { useI18n } from '../i18n';

  withDefaults(
    defineProps<{
      item?: Codeset | Template;
      inited?: boolean;
    }>(),
    {
      item: void 0,
      inited: true,
    },
  );

  const i18n = useGlobalI18n();
  const store = useStore();
  const i18nLocal = useI18n();

  const emit = defineEmits(['editCodeset', 'removeCodeset', 'initCodeset']);

  const editCodeset = (item: Codeset | Template) => {
    emit('editCodeset', item);
  };

  const removeCodeset = (item: Codeset | Template) => {
    emit('removeCodeset', item);
  };

  const initCodeset = (item: Codeset | Template) => {
    emit('initCodeset', item);
  };
</script>
