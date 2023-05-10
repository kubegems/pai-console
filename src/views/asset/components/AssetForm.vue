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
  <BaseDialog
    v-model="state.dialog"
    icon="mdi-expansion-card"
    :title="i18n.t('operate.add_c', [i18nLocal.t('resource.spec')])"
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.power_conf')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="6">
              <v-autocomplete
                v-model="gpu"
                color="primary"
                hide-selected
                :items="gpuSpecItem"
                :label="i18nLocal.t('tip.gpu_type')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.gpu"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small>
                    {{ item.text }}
                  </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                v-model="cpu"
                color="primary"
                hide-selected
                :items="cpuSpecItem"
                :label="i18nLocal.t('tip.cpu_type')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.cpu"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small> {{ item.text }} </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
          </v-row>
        </v-card-text>
        <BaseSubTitle :title="i18nLocal.t('tip.instance_info_conf')" />
        <v-card-text class="pa-2">
          <v-row>
            <v-col cols="4">
              <v-text-field v-model="obj.name" :label="i18nLocal.t('tip.name')" required :rules="objRules.name" />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model="obj.config.flops"
                :label="i18nLocal.t('tip.flops')"
                required
                :rules="objRules.flops"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model.number="obj.config.price"
                :label="i18nLocal.t('tip.price')"
                required
                :rules="objRules.price"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </template>
    <template #action>
      <v-btn class="float-right mx-2" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { required } from '@kubegems/extension/ruler';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { Instance, SkuResource } from '../../../api/instance';
  import { useI18n } from '../i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const query = useQuery();

  const state = reactive({
    dialog: false,
    valid: false,
    edit: false,
  });

  const obj = ref<Instance>(new Instance());
  const objRules = {
    name: [required, (v) => (v && v.length > 3) || i18nLocal.t('ruler.lt_length', [3])],
    flops: [required, (v) => parseFloat(v) > 0 || i18nLocal.t('ruler.gt_zero')],
    price: [required, (v) => parseFloat(v) > 0 || i18nLocal.t('ruler.gt_zero')],
    cpu: [required],
    gpu: [required],
  };

  const open = (): void => {
    state.dialog = true;
    getResourceItems();
  };
  const init = async (item: Instance): Promise<void> => {
    obj.value = await new Instance(item).getInstance();
    cpu.value = obj.value.resources.find((r) => {
      return r.resourceName.indexOf('cpu') > -1;
    });
    gpu.value = obj.value.resources.find((r) => {
      return r.resourceName.indexOf('gpu') > -1;
    });
  };
  defineExpose({
    open,
    init,
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      obj.value.region = query.value.region;
      obj.value.resources = [new SkuResource(cpu.value), new SkuResource(gpu.value)];
      if (state.edit) {
        await new Instance(obj.value).updateInstance();
      } else {
        await new Instance(obj.value).addInstance();
      }
      reset();
      emit('refresh');
    }
  };

  const reset = (): void => {
    state.dialog = false;
    state.edit = false;
    form.value.resetValidation();
    obj.value = new Instance();
    cpu.value = new SkuResource();
    gpu.value = new SkuResource();
  };

  const cpu = ref<SkuResource>(new SkuResource());
  const cpuSpecItem = ref([]);
  const gpu = ref<SkuResource>(new SkuResource());
  const gpuSpecItem = ref([]);
  const getResourceItems = async (): Promise<void> => {
    const data = await new Instance({ region: query.value.region }).getInstanceResourceList();
    cpuSpecItem.value = data.cpu.map((c) => {
      return { text: `${c.name}  ${c.resourceQuantity}${i18nLocal.t('tip.core')}`, value: c };
    });
    gpuSpecItem.value = data.gpu.map((c) => {
      return { text: `${c.name}  ${c.resourceQuantity}${i18nLocal.t('tip.core')}`, value: c };
    });
  };
</script>

<style lang="scss" scoped>
  .instance {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__watermark-bg {
      position: absolute;
      width: 100px;
      height: 90px;
      transform: rotate(47deg);
      top: -42px;
      right: -65px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      top: 7px;
      right: 3px;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }
</style>
