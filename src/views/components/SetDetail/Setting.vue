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
    <v-card class="pa-4" outlined>
      <div>{{ i18nLocal.t('tip.access_cert') }}</div>
      <BaseListItemForDetail title="Access Key">
        <template #content>
          <div class="text-body-2 text--secondary">
            {{
              state.showAccess
                ? set
                  ? onlySelf
                    ? set.status.readWriteUserName
                    : set.status.readOnlyUserName
                  : ''
                : '**********************************'
            }}
            <v-btn color="primary" icon small @click="state.showAccess = !state.showAccess">
              <v-icon color="primary" small> {{ state.showAccess ? 'mdi-eye-off' : 'mdi-eye' }} </v-icon>
            </v-btn>
            <v-btn color="grey" icon small @click="copyed('username')">
              <v-icon color="success" small> mdi-content-copy</v-icon>
            </v-btn>
            <input
              id="username"
              type="hidden"
              :value="set ? (onlySelf ? set.status.readWriteUserName : set.status.readOnlyUserName) : ''"
            />
          </div>
        </template>
      </BaseListItemForDetail>
      <BaseListItemForDetail title="Secret Key">
        <template #content>
          <div class="text-body-2 text--secondary">
            {{
              state.showSecret
                ? set
                  ? onlySelf
                    ? set.status.readWritePassword
                    : set.status.readOnlyPassword
                  : ''
                : '**********************************'
            }}
            <v-btn color="primary" icon small @click="state.showSecret = !state.showSecret">
              <v-icon color="primary" small> {{ state.showSecret ? 'mdi-eye-off' : 'mdi-eye' }} </v-icon>
            </v-btn>
            <v-btn color="grey" icon small @click="copyed('password')">
              <v-icon color="success" small> mdi-content-copy</v-icon>
            </v-btn>
            <input
              id="password"
              type="hidden"
              :value="set ? (onlySelf ? set.status.readWritePassword : set.status.readOnlyPassword) : ''"
            />
          </div>
        </template>
      </BaseListItemForDetail>
    </v-card>

    <v-card class="pa-4 mt-3" outlined>
      <div>{{ i18nLocal.t('tip.data_perm') }}</div>
      <v-radio-group v-model="onlySelf" class="mt-5 ml-4" row>
        <v-radio hide-details :label="i18nLocal.t('tip.only_self')" :value="true" />
        <v-radio hide-details :label="i18nLocal.t('tip.only_tenant')" :value="false" />
      </v-radio-group>

      <div v-if="kind === 'modelset' || kind === 'dataset'" class="d-flex ml-4 mb-4">
        <v-switch
          v-model="isPublic"
          class="mt-5"
          hide-details
          inset
          :label="i18nLocal.t(`tip.public_${kind}`)"
          @change="isPublicChange"
        />
        <div class="warning--text text-body-2 mt-5 tip ml-2 d-flex">
          <v-icon color="warning" small> mdi-alert</v-icon>
          {{ i18nLocal.t('tip.public_tip') }}
        </div>
      </div>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref, watch } from 'vue';

  import { Dataset } from '../../../api/dataset';
  import { Modelset } from '../../../api/modelset';
  import { Workspace } from '../../../api/workspace';
  import { useI18n } from '../i18n';

  const i18nLocal = useI18n();
  const store = useStore();

  const props = withDefaults(
    defineProps<{
      set?: Dataset | Modelset | Workspace;
      kind?: string;
    }>(),
    {
      set: void 0,
      kind: 'dataset',
    },
  );

  const isPublic = ref(false);
  watch(
    () => props.set,
    (newVal) => {
      if (newVal && newVal.name) {
        isPublic.value = newVal?.public || false;
      }
    },
    { deep: true, immediate: true },
  );

  const state = reactive({
    showSecret: false,
    showAccess: false,
  });

  const onlySelf = ref(true);

  const copyed = async (id: string): Promise<void> => {
    let text = (document.getElementById(id) as HTMLInputElement).value;
    await navigator.clipboard?.writeText(text);
    store.commit('SET_SNACKBAR', {
      text: i18nLocal.t('tip.copyed'),
      color: 'success',
    });
  };

  const publicSet = (item: Dataset | Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.open_c', [
        props.kind === 'dataset' ? i18nLocal.t('resource.dataset') : i18nLocal.t('resource.model'),
      ]),
      content: {
        text: `${i18nLocal.t('operate.open_c', [
          props.kind === 'dataset' ? i18nLocal.t('resource.dataset') : i18nLocal.t('resource.model'),
        ])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.public = true;
          if (param.item.kind === 'dataset') await new Dataset(param.item).updateDataset();
          else if (param.item.kind === 'modelset') await new Modelset(param.item).updateModelset();
        }
      },
      doClose: (param) => {
        if (param.item.name.length > 0) {
          isPublic.value = false;
        }
      },
    });
  };

  const privateSet = (item: Dataset | Modelset): void => {
    store.commit('SET_CONFIRM', {
      title: i18nLocal.t('operate.private_c', [i18nLocal.t('resource.dataset')]),
      content: {
        text: `${i18nLocal.t('operate.private_c', [i18nLocal.t('resource.dataset')])} ${item.name}`,
        type: 'confirm',
      },
      param: { item },
      doFunc: async (param) => {
        if (param.item.name.length > 0) {
          param.item.public = false;
          if (param.item.kind === 'dataset') await new Dataset(param.item).updateDataset();
          else if (param.item.kind === 'modelset') await new Modelset(param.item).updateModelset();
        }
      },
      doClose: (param) => {
        if (param.item.name.length > 0) {
          isPublic.value = true;
        }
      },
    });
  };

  const isPublicChange = () => {
    isPublic.value ? publicSet(props.set as any) : privateSet(props.set as any);
  };
</script>

<style lang="scss" scoped>
  .tip {
    line-height: 24px;
  }
</style>
