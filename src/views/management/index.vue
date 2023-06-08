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
  <v-container fluid>
    <BaseBreadcrumb />
    <div>
      <v-row>
        <v-col cols="8">
          <v-row>
            <v-col v-for="(item, index) in manageItems" :key="index" cols="6">
              <v-hover #default="{ hover }">
                <v-card class="kubegems__pointer card__pos" :elevation="hover ? 2 : 0" flat>
                  <v-list-item three-line>
                    <v-list-item-content>
                      <v-list-item-title class="text-body-2 kubegems__pointer">
                        <div class="float-left">
                          <BaseLogo :color="store.state.ThemeColor" :icon-name="item.icon" :ml="0" :width="50" />
                        </div>
                        <div class="float-left card__name ml-2">
                          {{ item.text }}
                        </div>
                        <div class="card__fill" />
                        <div class="kubegems__clear-float" />
                      </v-list-item-title>
                      <v-list-item-subtitle>
                        <span class="text-body-2"> {{ item.desc }} </span>
                        <v-btn class="float-right" color="primary" small text @click.stop="enterManagePage(item)">
                          进入管理页
                        </v-btn>
                      </v-list-item-subtitle>
                    </v-list-item-content>
                  </v-list-item>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="4">
          <v-card :min-height="height">
            <v-card-text>
              <div class="text-subtitle-1">说明</div>
              <v-list>
                <v-list-item v-for="(item, index) in manageItems" :key="index" two-line>
                  <v-list-item-content>
                    <v-list-item-title class="text-subtitle-2 kubegems__pointer kubegems__text">
                      {{ item.text }}
                    </v-list-item-title>
                    <v-list-item-content>
                      <div class="desc">
                        {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }}
                        {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }} {{ item.desc }}
                      </div>
                    </v-list-item-content>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>
  </v-container>
</template>

<script lang="ts" setup>
  import { useParams, useRouter } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { computed, ref } from 'vue';

  const router = useRouter();
  const routeParams = useParams();
  const store = useStore();

  const height = computed(() => {
    return (window.innerHeight - 152) / store.state.Scale;
  });

  const manageItems = ref([
    { text: 'Index 服务管理', value: 'index', desc: 'Index 服务管理', icon: 'mdi:sort-alphabetical-descending' },
    { text: '开源数据集管理', value: 'modelset', desc: '开源数据集管理', icon: 'mdi:database' },
    { text: '开源模型集管理', value: 'dataset', desc: '开源模型集管理', icon: 'mdi:cube' },
    { text: '开源镜像管理', value: 'image', desc: '开源镜像管理', icon: 'mdi:box-shadow' },
    { text: 'ModelX 算法仓', value: 'modelx', desc: 'ModelX 算法仓', icon: 'kubegems' },
  ]);

  const enterManagePage = (item: any) => {
    if (item.value === 'index')
      router.push({
        name: 'admin-pai-management-index',
        params: { ...routeParams.value },
      });
  };
</script>

<style lang="scss" scoped>
  .card {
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

    &__fill {
      height: 80px;
    }
  }

  .desc {
    line-height: 1.5;
    color: grey;
  }
</style>
