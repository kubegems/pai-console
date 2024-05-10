<template>
  <v-hover #default="{ hover }">
    <v-card class="mx-auto pa-4" :elevation="hover ? 5 : -1" outlined :style="{ position: 'relative' }">
      <v-menu v-if="item.creator === store.state.User.Username" left>
        <template #activator="{ on }">
          <v-btn class="float-right" icon v-on="on">
            <BaseIcon color="primary" height="24px" icon="tabler:settings-cog" width="24px" />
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
      <div class="card__div">
        <div class="float-left mr-4">
          <v-avatar
            class="primary--text font-weight-medium"
            color="white"
            rounded
            :size="56"
            :style="{ minWidth: `56px`, width: `56px` }"
          >
            <BaseLogo default-logo="pai" icon-name="git" :ml="0" :mt="2" :width="48" />
          </v-avatar>
        </div>
        <div class="float-left card__name text-subtitle-2 font-weight-medium mt-1">
          <span class="card__title text-body-1 text--primary">{{ item.displayName || item.name }}</span>

          <div class="text-body-2 mt-1 card__desc text--secondary">
            <div class="float-left d-flex" :style="{ lineHeight: '22px' }">
              <BaseIcon
                class="mr-1"
                color="rgba(0,0,0,0.6)"
                height="20px"
                icon="tabler:git-branch"
                :style="{ marginTop: '2px' }"
                width="20px"
              />
              Branch: {{ item.config ? item.config.branch : '-' }}
            </div>
            <template v-if="item.instance">
              <div class="float-left">
                <v-icon class="xiaoshi__dot">mdi-circle-small</v-icon>
              </div>
              <div class="float-left">
                <v-chip class="success--text lightsuccess font-weight-medium" label small>
                  {{ i18nLocal.t('tip.geted') }}
                </v-chip>
              </div>
            </template>
          </div>
        </div>
        <div class="xiaoshi__clear-float" />
      </div>
    </v-card>
  </v-hover>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';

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
