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
  <div class="mt-6">
    <v-row>
      <v-col v-for="(item, index) in catalogItems" :key="index" cols="3">
        <v-hover #default="{ hover }">
          <v-card
            :class="{ kubegems__pointer: true, catalog: item.value === catalog, catalog__pos: true }"
            :elevation="hover ? 2 : 0"
            flat
            @click="setCatalog(item)"
          >
            <v-list-item three-line>
              <v-list-item-content>
                <v-list-item-title class="text-body-2 kubegems__pointer">
                  <div class="float-left">
                    <BaseLogo :icon-name="item.icon" :ml="0" :width="50" />
                  </div>
                  <div class="float-left catalog__name ml-2">
                    {{ item.text }}
                  </div>
                  <div class="kubegems__clear-float" />
                </v-list-item-title>
                <v-list-item-subtitle>
                  <span class="text-body-2"> {{ item.desc }} </span>
                  <v-btn class="float-right" color="primary" small text @click.stop="openStore(item)">查看</v-btn>
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-card>
        </v-hover>
      </v-col>
    </v-row>
  </div>
</template>

<script lang="ts" setup>
  import { useParams, useRouter } from '@kubegems/extension/router';
  import { onMounted, ref } from 'vue';

  const router = useRouter();
  const routeParams = useParams();

  const catalog = ref('CloudMinds');
  const catalogItems = ref([
    { text: 'ModelX 模型 Hub', value: 'CloudMinds', desc: 'KubeGems PAI提供', icon: 'kubegems' },
    { text: 'Hugging Face Hub', value: 'huggingface', desc: '开源社区', icon: 'huggingface' },
  ]);

  const emit = defineEmits(['change', 'input']);
  const setCatalog = (item: any) => {
    catalog.value = item.value;
    emit('input', item.value);
    emit('change', item.value);
  };

  const openStore = (item: any) => {
    router.push({
      name: 'pai-model-list',
      params: { ...routeParams.value, registry: item.value },
      query: { registry: item.value },
    });
  };

  onMounted(() => {
    emit('input', catalog.value);
    emit('change', catalog.value);
  });
</script>

<style lang="scss" scoped>
  .catalog {
    border: 2px solid var(--primary-color);

    &__pos {
      position: relative;
      background-color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__name {
      line-height: 50px;
    }
  }
</style>
