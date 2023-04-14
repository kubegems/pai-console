/*
 * Copyright 2022 The kubegems.io Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { RouteConfig } from 'vue-router';

export const pai: RouteConfig[] = [
  {
    path: '/pai',
    name: 'pai',
    component: () => import('@/layouts/Layout.vue'),
    redirect: { name: 'pai-overview' },
    children: [
      // overview
      {
        path: '',
        meta: {
          header: 'routerbar.pai.h_dashboard',
          title: 'routerbar.pai.g_dashboard',
          icon: 'mdi-view-dashboard',
          show: true,
        },
        redirect: { name: 'pai-overview' },
        component: () => import('@/layouts/Container.vue'),
        children: [
          {
            path: `overview`,
            name: 'pai-overview',
            component: () => import('@/views/dashboard/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.dashboard',
              upToAdmin: true,
              icon: 'mdi-home',
              show: true,
              rootName: 'pai',
              tip: 'pai',
            },
          },
        ],
      },
      {
        path: '',
        meta: {
          header: 'routerbar.pai.h_task',
          title: 'routerbar.pai.g_task',
          icon: 'mdi-file-tree',
          show: true,
        },
        redirect: { name: 'pai-train' },
        component: () => import('@/layouts/Container.vue'),
        children: [
          {
            path: `train`,
            name: 'pai-train',
            component: () => import('@/views/task/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.train_task',
              upToAdmin: true,
              icon: 'mdi-function-variant',
              show: true,
              rootName: 'pai',
              tip: 'pai_train',
            },
          },
          {
            path: `dataset`,
            name: 'pai-dataset',
            component: () => import('@/views/dataset/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.dataset',
              upToAdmin: true,
              icon: 'mdi-database',
              show: true,
              rootName: 'pai',
              tip: 'pai_dataset',
            },
          },
          {
            path: `framework`,
            name: 'pai-framework',
            component: () => import('@/views/framework/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.framework',
              upToAdmin: true,
              icon: 'mdi-box-shadow',
              show: true,
              rootName: 'pai',
              tip: 'pai_framework',
            },
          },
        ],
      },
      {
        path: '',
        meta: {
          title: 'routerbar.pai.g_asset',
          icon: 'mdi-application',
          show: false,
        },
        redirect: { name: 'pai-cluster' },
        component: () => import('@/layouts/Container.vue'),
        children: [
          {
            path: `cluster`,
            name: 'pai-cluster',
            component: () => import('@/views/cluster/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.cluster',
              upToAdmin: true,
              icon: 'mdi-server',
              show: true,
              rootName: 'pai',
              tip: 'pai_cluster',
            },
          },
          {
            path: `instacne`,
            name: 'pai-instacne',
            component: () => import('@/views/asset/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.instance',
              upToAdmin: true,
              icon: 'mdi-expansion-card',
              show: true,
              rootName: 'pai',
              tip: 'pai_instance',
            },
          },
        ],
      },
    ],
  },
];
