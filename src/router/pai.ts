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
            path: `train/:name`,
            name: 'pai-train-detail',
            component: () => import('@/views/task/detail.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.train_task',
              upToAdmin: true,
              icon: 'mdi-function-variant',
              show: false,
              rootName: 'pai',
              tip: 'pai_train',
            },
          },
          {
            path: `develop`,
            name: 'pai-develop',
            component: () => import('@/views/develop/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.develop',
              upToAdmin: true,
              icon: 'mdi-developer-board',
              show: true,
              rootName: 'pai',
              tip: 'pai_develop',
            },
          },
        ],
      },
      {
        path: '',
        meta: {
          header: 'routerbar.pai.h_asset',
          title: 'routerbar.pai.g_ai_asset',
          icon: 'mdi-sitemap',
          show: false,
        },
        redirect: { name: 'pai-cluster' },
        component: () => import('@/layouts/Container.vue'),
        children: [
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
            path: `model`,
            name: 'pai-model',
            component: () => import('@/views/model/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.model',
              upToAdmin: true,
              icon: 'mdi-database-lock',
              show: true,
              rootName: 'pai',
              tip: 'pai_model',
            },
          },
          {
            path: `image`,
            name: 'pai-image',
            component: () => import('@/views/image/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.image',
              upToAdmin: true,
              icon: 'mdi-box-shadow',
              show: true,
              rootName: 'pai',
              tip: 'pai_image',
            },
          },
          {
            path: `code`,
            name: 'pai-code',
            component: () => import('@/views/code/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.code',
              upToAdmin: true,
              icon: 'mdi-code-json',
              show: true,
              rootName: 'pai',
              tip: 'pai_code',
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
            path: `cluster/:name`,
            name: 'pai-cluster-detail',
            component: () => import('@/views/cluster/detail.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.cluster',
              upToAdmin: true,
              icon: 'mdi-server',
              show: false,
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
      {
        path: '',
        meta: {
          header: 'routerbar.pai.h_cost',
          title: 'routerbar.pai.g_cost',
          icon: 'mdi-currency-usd',
          show: false,
        },
        redirect: { name: 'pai-cluster' },
        component: () => import('@/layouts/Container.vue'),
        children: [
          {
            path: `const`,
            name: 'pai-cost-dash',
            component: () => import('@/views/cost/dashboard.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.cost_dash',
              upToAdmin: true,
              icon: 'mdi-view-dashboard',
              show: true,
              rootName: 'pai',
              tip: 'pai_cost_dash',
            },
          },
          {
            path: `cost/analysis`,
            name: 'pai-cost-analysis',
            component: () => import('@/views/cost/index.vue'),
            meta: {
              requireAuth: true,
              title: 'routerbar.pai.cost_analysis',
              upToAdmin: true,
              icon: 'mdi-google-analytics',
              show: true,
              rootName: 'pai',
              tip: 'pai_cost_analysis',
            },
          },
        ],
      },
    ],
  },
];
