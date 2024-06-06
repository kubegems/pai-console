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
    <v-card class="pa-4 mt-3" outlined>
      <v-form ref="form" v-model="state.validCacheSize" lazy-validation @submit.prevent>
        <div>{{ i18nLocal.t('tip.cache_set') }}</div>
        <div class="d-flex ml-4">
          <v-switch v-model="manager.on" class="mt-5" hide-details inset :label="i18nLocal.t('tip.enable')" />
        </div>
        <template v-if="manager.on">
          <div class="mt-5">
            <div> {{ i18nLocal.t('tip.cache_size') }}</div>
            <div class="d-flex mt-2 ml-4">
              <div :style="{ width: '150px' }">
                <v-text-field
                  v-model.number="cacheSize"
                  dense
                  outlined
                  required
                  :rules="managerRules.cacheSize"
                  suffix="Gi"
                  type="number"
                />
              </div>
            </div>
          </div>
          <div class="mt-1">
            <div class="d-flex">
              <a class="text--primary d-flex" @click.stop="state.menu = !state.menu">
                {{ i18nLocal.t('tip.advanced_set') }}
                <v-icon v-if="state.menu" class="text--primary" right>mdi-chevron-up</v-icon>
                <v-icon v-else class="text--primary" right>mdi-chevron-down</v-icon>
              </a>
            </div>
            <div v-if="state.menu" class="ml-4">
              <div class="warning--text text-body-2 mt-5 tip ml-2 d-flex">
                <v-switch
                  v-model="manager.writeCache"
                  hide-details
                  inset
                  :label="i18nLocal.t('tip.enable_write_cache')"
                />

                {{ i18nLocal.t('tip.enable_write_cache_tip') }}
              </div>
              <v-switch v-if="false" class="mt-5" hide-details inset :label="i18nLocal.t('tip.distributed_cache')" />
            </div>
          </div>
        </template>

        <div class="mt-5">
          <v-btn color="primary" text @click.stop="confirmCache">
            {{ i18n.t('operate.save') }}
          </v-btn>
        </div>
      </v-form>
    </v-card>

    <v-card v-if="false" class="pa-4 mt-3" outlined>
      <div>{{ i18nLocal.t('tip.preload_set') }}</div>
      <div class="d-flex ml-4">
        <v-switch class="mt-5" hide-details inset :label="i18nLocal.t('tip.enable')" />
        <div class="warning--text text-body-2 mt-5 tip ml-2 d-flex">
          {{ i18nLocal.t('tip.preload_tip') }}
        </div>
      </div>

      <div class="mt-5">
        <div>
          {{ i18nLocal.t('tip.preload_path') }}
          <v-btn color="primary" small text>
            {{ i18nLocal.t('tip.add_path') }}
          </v-btn>
        </div>
        <div class="mt-2 ml-4">
          <div> /warm_up/dir </div>
          <div> /warm_up/dir2 </div>
        </div>
      </div>

      <div class="mt-5">
        <v-btn color="primary" text>
          {{ i18n.t('operate.save') }}
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref, watch } from 'vue';

  import { DataModel, SetBase } from '../../../../api/base';
  import { Dataset } from '../../../../api/dataset';
  import { Modelset } from '../../../../api/modelset';
  import { Workspace } from '../../../../api/workspace';
  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
    }>(),
    {
      set: void 0,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();
  const store = useStore();

  const state = reactive({
    menu: false,
    validCacheSize: false,
  });

  const cacheSize = ref<number>(10);
  const manager = ref<DataModel>(new DataModel());
  const managerRules = {
    cacheSize: [required, (v) => !!(v >= 10 && v <= 1024) || i18nLocal.t('tip.size_tip')],
  };

  const getDataManager = async (): Promise<void> => {
    const data = await new SetBase(props.set).getDataManager();
    manager.value = data;
    cacheSize.value = manager.value.cacheSize ? manager.value.cacheSize / 1024 : 10;
    state.menu = manager.value.writeCache || false;
  };

  watch(
    () => props.set,
    (newValue) => {
      if (newValue && newValue.name) {
        getDataManager();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const form = ref<any>(void 0);
  const confirmCache = async () => {
    if (form.value.validate(true)) {
      store.commit('SET_CONFIRM', {
        title: i18nLocal.t('operate.save_c', [i18nLocal.t('tip.cache_set')]),
        content: {
          text: i18nLocal.t('operate.save_c', [i18nLocal.t('tip.cache_set')]),
          type: 'confirm',
        },
        param: {},
        doFunc: async () => {
          manager.value.cacheSize = cacheSize.value * 1024;
          await new SetBase(props.set).addDataManager(manager.value);
          getDataManager();
        },
      });
    }
  };
</script>

<style lang="scss" scoped>
  .tip {
    line-height: 24px;
  }

  .form__tip {
    line-height: 36px;
  }
</style>
