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
    :title="
      state.edit
        ? i18n.t('operate.update_c', [i18nLocal.t('resource.spec')])
        : i18n.t('operate.add_c', [i18nLocal.t('resource.spec')])
    "
    :width="1000"
    @reset="reset"
  >
    <template #content>
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <BaseSubTitle :title="i18nLocal.t('tip.power_conf')" />
        <v-card-text class="pa-2">
          <v-switch
            v-model="state.needGpu"
            class="mb-2"
            hide-details
            label="GPU"
            :readonly="state.edit"
            @change="needGpuChanged"
          />
          <v-row>
            <template v-if="state.needGpu">
              <v-col cols="6">
                <v-autocomplete
                  v-model="gpu"
                  color="primary"
                  hide-selected
                  :items="gpuSpecItems"
                  :label="i18nLocal.t('tip.gpu_type')"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.gpu"
                  @change="gpuChanged"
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
                  v-model="gpuCore"
                  color="primary"
                  hide-selected
                  :items="gpuCoreItems"
                  :label="`GPU ${i18nLocal.t('tip.core')}`"
                  :no-data-text="i18n.t('data.no_data')"
                  :rules="objRules.gpuCore"
                >
                  <template #selection="{ item }">
                    <v-chip color="primary" small> {{ item.text }} </v-chip>
                  </template>
                </v-autocomplete>
              </v-col>
            </template>
            <v-col cols="6">
              <v-autocomplete
                v-model="cpu"
                color="primary"
                hide-selected
                :items="cpuSpecItems"
                :label="i18nLocal.t('tip.cpu_type')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.cpu"
              >
                <template #selection="{ item }">
                  <v-chip color="primary" small> {{ item.text }} </v-chip>
                </template>
              </v-autocomplete>
            </v-col>
            <v-col cols="6">
              <v-autocomplete
                v-model="cpuSku"
                color="primary"
                hide-selected
                :items="cpuSkuItems"
                :label="i18nLocal.t('tip.spec')"
                :no-data-text="i18n.t('data.no_data')"
                :rules="objRules.cpuSpec"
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
              <v-text-field
                v-model="specName"
                :label="i18nLocal.t('tip.name')"
                readonly
                required
                :rules="objRules.name"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model="obj.config.flops"
                :label="i18nLocal.t('tip.flops')"
                required
                :rules="objRules.flops"
                suffix="TFLOPS/S"
                type="number"
              />
            </v-col>
            <v-col cols="4">
              <v-text-field
                v-model.number="obj.config.price"
                :label="i18nLocal.t('tip.price')"
                prefix="¥"
                required
                :rules="objRules.price"
                :suffix="`/${i18nLocal.t('tip.hour')}`"
                type="number"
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
  import { SKU_PREFIX_LIST } from '@kubegems/libs/constants/sku';
  import { ComputedRef, computed, reactive, ref } from 'vue';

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
    needGpu: true,
  });

  const needGpuChanged = (): void => {
    if (!state.needGpu) getResourceItems();
  };

  const obj = ref<Instance>(new Instance());
  const objRules = {
    name: [],
    flops: [required, (v) => parseFloat(v) >= 0 || i18nLocal.t('ruler.gt_zero')],
    price: [required, (v) => parseFloat(v) >= 0 || i18nLocal.t('ruler.gt_zero')],
    cpu: [required],
    cpuSpec: [required],
    gpu: [required],
    gpuCore: [required],
  };

  const gpuCore = ref(0);
  const gpuCoreItems = computed(() => {
    return Array.from({ length: parseInt(gpuObj.value.resourceQuantity) }, (v, i) => i + 1).map((item) => {
      return { text: `${item} ${i18nLocal.t('tip.core')}`, value: item };
    });
  });

  const cpuSku = ref(void 0);
  const cpuSkuMapItems = computed(() => {
    if (state.needGpu)
      return [
        { text: `4${i18nLocal.t('tip.core')} 30Gi`, value: 'large', cpu: 4, menory: '30Gi' },
        { text: `8${i18nLocal.t('tip.core')} 60Gi`, value: '2xlarge', cpu: 8, menory: '60Gi' },
        { text: `12${i18nLocal.t('tip.core')} 60Gi`, value: '3xslarge', cpu: 12, menory: '60Gi' },
        { text: `12${i18nLocal.t('tip.core')} 90Gi`, value: '3xlarge', cpu: 12, menory: '90Gi' },
        { text: `16${i18nLocal.t('tip.core')} 90Gi`, value: '4xslarge', cpu: 16, menory: '90Gi' },
        { text: `16${i18nLocal.t('tip.core')} 112Gi`, value: '4xlarge', cpu: 16, menory: '112Gi' },
        { text: `32${i18nLocal.t('tip.core')} 112Gi`, value: '8xslarge', cpu: 32, menory: '112Gi' },
        { text: `32${i18nLocal.t('tip.core')} 224Gi`, value: '8xlarge', cpu: 32, menory: '224Gi' },
        { text: `48${i18nLocal.t('tip.core')} 224Gi`, value: '12xslarge', cpu: 48, menory: '224Gi' },
        { text: `48${i18nLocal.t('tip.core')} 420Gi`, value: '12xlarge', cpu: 48, menory: '420Gi' },
        { text: `56${i18nLocal.t('tip.core')} 420Gi`, value: '14xslarge', cpu: 56, menory: '420Gi' },
        { text: `56${i18nLocal.t('tip.core')} 600Gi`, value: '14xlarge', cpu: 56, menory: '600Gi' },
        { text: `80${i18nLocal.t('tip.core')} 600Gi`, value: '20xslarge', cpu: 80, menory: '600Gi' },
      ];
    else
      return [
        { text: `1${i18nLocal.t('tip.core')} 2Gi`, value: 'standard', cpu: 1, menory: '2Gi' },
        { text: `2${i18nLocal.t('tip.core')} 4Gi`, value: 'medium', cpu: 2, menory: '4Gi' },
        { text: `4${i18nLocal.t('tip.core')} 8Gi`, value: 'large', cpu: 4, menory: '8Gi' },
        { text: `8${i18nLocal.t('tip.core')} 60Gi`, value: '2xlarge', cpu: 8, menory: '60Gi' },
        { text: `12${i18nLocal.t('tip.core')} 60Gi`, value: '3xslarge', cpu: 12, menory: '60Gi' },
        { text: `12${i18nLocal.t('tip.core')} 90Gi`, value: '3xlarge', cpu: 12, menory: '90Gi' },
        { text: `16${i18nLocal.t('tip.core')} 90Gi`, value: '4xslarge', cpu: 16, menory: '90Gi' },
        { text: `16${i18nLocal.t('tip.core')} 112Gi`, value: '4xlarge', cpu: 16, menory: '112Gi' },
        { text: `32${i18nLocal.t('tip.core')} 112Gi`, value: '8xslarge', cpu: 32, menory: '112Gi' },
        { text: `32${i18nLocal.t('tip.core')} 224Gi`, value: '8xlarge', cpu: 32, menory: '224Gi' },
        { text: `48${i18nLocal.t('tip.core')} 224Gi`, value: '12xslarge', cpu: 48, menory: '224Gi' },
      ];
  });
  const cpuSkuItems = computed(() => {
    return cpuSkuMapItems.value.map((item) => {
      if (item.cpu <= parseInt(cpuObj.value.resourceQuantity)) {
        return item;
      }
    });
  });

  const open = (): void => {
    state.dialog = true;
    getResourceItems();
  };
  const init = async (item: Instance): Promise<void> => {
    state.edit = true;
    obj.value = await new Instance(item).getInstance();
    const _cpu = obj.value.resources.find((r) => {
      return r.resourceName.indexOf('cpu') > -1;
    });
    const _gpu = obj.value.resources.find((r) => {
      return r.resourceName.indexOf('gpu') > -1;
    });
    const _memory = obj.value.resources.find((r) => {
      return r.resourceName.indexOf('memory') > -1;
    });
    cpu.value = _cpu.name;
    gpu.value = _gpu.name;
    cpuSku.value = cpuSkuMapItems.value.find((c) => {
      return c.cpu === parseInt(_cpu.resourceQuantity) && c.menory === _memory.resourceQuantity;
    })?.value;
    gpuCore.value = parseInt(_gpu.resourceQuantity);
    gpuChanged();
  };
  defineExpose({
    open,
    init,
  });

  const cpuObj: ComputedRef<SkuResource> = computed(() => {
    const _cpu = cpuSpecItems.value.find((c) => {
      return c.value === cpu.value;
    });
    return new SkuResource(_cpu?.cpu);
  });
  const gpuObj: ComputedRef<SkuResource> = computed(() => {
    const _gpu = gpuSpecItems.value.find((c) => {
      return c.value === gpu.value;
    });
    return new SkuResource(_gpu?.gpu);
  });

  const form = ref(null);
  const emit = defineEmits(['refresh']);
  const confirm = async (): Promise<void> => {
    if (form.value.validate(true)) {
      const cpuSpec = cpuSkuMapItems.value.find((c) => {
        return c.value === cpuSku.value;
      });
      obj.value.name = specName.value;
      obj.value.region = query.value.region;
      obj.value.resources = [
        new SkuResource({ ...cpuObj.value, resourceQuantity: cpuSpec.cpu }),
        new SkuResource({ name: 'memory', resourceName: 'memory', resourceQuantity: cpuSpec.menory }),
      ];
      if (state.needGpu) {
        obj.value.resources = obj.value.resources.concat([
          new SkuResource({ ...gpuObj.value, resourceQuantity: gpuCore.value }),
        ]);
      }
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
    cpu.value = void 0;
    gpu.value = void 0;
    gpuCore.value = 0;
    cpuSku.value = void 0;
    prefix.value = '';
  };

  const cpu = ref<string>(void 0);
  const cpuSpecItems = ref([]);
  const gpu = ref<string>(void 0);
  const gpuSpecItems = ref([]);
  const getResourceItems = async (gpu: string = void 0): Promise<void> => {
    const data = await new Instance({ region: query.value.region }).getInstanceResourceList(
      gpu ? { 'gpu-name': gpu } : {},
    );
    if (gpu) {
      cpuSpecItems.value = data.cpu.map((c) => {
        return { text: c.name, value: c.name, cpu: c };
      });
    } else {
      gpuSpecItems.value = data.gpu.map((c) => {
        return { text: c.name, value: c.name, gpu: c };
      });
      cpuSpecItems.value = data.cpu.map((c) => {
        return { text: c.name, value: c.name, cpu: c };
      });
    }
  };

  const prefix = ref('');
  const gpuChanged = (): void => {
    const pr = SKU_PREFIX_LIST.find((pre) => {
      return gpu.value.indexOf(pre.sku) > -1;
    });
    prefix.value = pr?.prefix || '';
    getResourceItems(gpu.value);
  };

  const specName = computed(() => {
    if (state.needGpu) {
      return `${prefix.value}-${gpuCore.value}.${cpuSku.value || ''}`;
    } else {
      if (cpu.value) {
        const cpuPrefix = cpu.value.indexOf('Intel') > -1 ? 'I' : 'A';
        return `${cpuPrefix}.${cpuSku.value || ''}`;
      }
      return '';
    }
  });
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
