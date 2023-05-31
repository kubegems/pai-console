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
  <v-card class="mt-3 card">
    <v-card-text>
      <VueOkrTree
        class="training-tree"
        current-lable-class-name="crrent-active-class"
        :data="outputTree"
        direction="horizontal"
        :left-data="setTree"
        only-both-tree
        :render-content="renderContent"
        :style="{ height: `${height}px`, minHeight: `${height}px` }"
      />
    </v-card-text>

    <ViewSet ref="viewer" />
  </v-card>
</template>

<script lang="tsx" setup>
  import { useStore } from '@kubegems/extension/store';
  import { POD_STATUS_COLOR } from '@kubegems/libs/constants/resource';
  import { beautifyFloatNum, beautifyStorageUnit, deepCopy } from '@kubegems/libs/utils/helpers';
  import moment from 'moment';
  import { computed, ref, watch } from 'vue';
  import { VueOkrTree } from 'vue-okr-tree';

  import 'vue-okr-tree/dist/vue-okr-tree.css';

  import { Set } from '../../../api/base';
  import { Job } from '../../../api/job';
  import ViewSet from '../../components/ViewSet.vue';
  import { useI18n } from '../i18n';

  const props = withDefaults(
    defineProps<{
      job?: Job;
    }>(),
    {
      job: void 0,
    },
  );

  const store = useStore();
  const i18nLocal = useI18n();

  const height = computed(() => {
    return window.innerHeight - parseInt((230 * store.state.Scale).toString()) - 13;
  });

  const setTree = ref([]);
  const outputTree = ref([]);

  const getMountList = async (): Promise<void> => {
    const data = await new Job(props.job).getMountListInJob();
    const [role] = data.roles;
    if (role) {
      const metrics = await new Set().getSetBucketMetrics(
        role.mounts.map((p) => {
          return p.status.bucket;
        }),
        { noprocessing: true },
      );

      role.mounts.forEach((p) => {
        p.status.size = beautifyStorageUnit(parseFloat(metrics.size[p.status.bucket] || '0'));
        p.status.count = beautifyFloatNum(parseInt(metrics.count[p.status.bucket] || '0'), 0);
      });

      role.mounts.forEach((item) => {
        if (item.kind === 'output') {
          const [job] = outputTree.value;
          if (job) {
            job.children.push({
              id: `output-${item.name}`,
              ...item,
            });
          }
        } else {
          const [job] = setTree.value;
          if (job) {
            job.children.push({
              id: `${item.kind}-${item.name}`,
              ...item,
            });
          }
        }
      });
    }
    setTree.value = setTree.value.slice();
    outputTree.value = outputTree.value.slice();
  };

  const renderContent = (h, node) => {
    /* eslint-disable jsx-quotes */
    const [top, right] = ['10px', '-4px'];
    let offset: any = {};
    offset = { class: {}, style: { top: top, right: right } };
    if (node.data.kind === 'output') {
      offset = { class: {}, style: { top: '8px', right: '4px' } };
    } else if (['dataset', 'codeset', 'modelset'].indexOf(node.data.kind) > -1) {
      offset = { class: {}, style: { top: '9px', right: '-1px' } };
    }

    const jobStatus = {
      class: {
        'v-avatar': true,
        'mr-1': true,
        'kubegems__waiting-flashing': props.job?.status?.state?.phase === 'Pending',
      },
      style: {
        height: '10px',
        minWidth: '10px',
        width: '10px',
        marginTop: '-2px',
        backgroundColor: POD_STATUS_COLOR[props.job?.status?.state?.phase] || 'grey',
      },
    };

    return (
      <v-card class="mx-auto rounded training_card__pos pa-2" flat height="100%">
        <div class="text-h6 primary--text">
          <div class="float-left">{node.data.name}</div>
          <div class="kubegems__clear-float" />
          <div class="text-left text-body-2">{node.data?.targetPath || ''}</div>
          {['codeset'].indexOf(node.data.kind) > -1 ? (
            <div class="mb-1 text-caption text-left">{node.data.config ? node.data.config.addr || '-' : '-'}</div>
          ) : (
            ''
          )}
          <div class="mb-2 text-caption text-left">
            {moment(node.data.updatedAt).format('YYYY-MM-DD HH:mm:ss')} By {node.data.creator}
          </div>
        </div>
        <v-divider />
        {/* <v-list-item class="px-0" three-line>
          <v-list-item-avatar class="primary--text" tile></v-list-item-avatar>
          <v-list-item-content class="card__content">{node.data.description}</v-list-item-content>
        </v-list-item> */}

        {['dataset', 'modelset'].indexOf(node.data.kind) > -1 ? (
          <v-card-actions class="px-0">
            <v-list-item-subtitle
              class="text-body-2 text--lighten-4 card__desc card__desc__wd text-left"
              min-height="48"
            >
              <v-icon color="orange" small class="mr-1">
                mdi-chart-donut
              </v-icon>
              Size: {node.data?.status?.size || 0}
              <span class="mx-2" />
            </v-list-item-subtitle>
            <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd text-left">
              <v-icon color="orange" small class="mr-1">
                mdi-bucket
              </v-icon>
              Objects: {node.data?.status?.count || 0}
              <span class="mx-2" />
            </v-list-item-subtitle>
            <v-spacer />
            <v-spacer />
            <v-spacer />
            <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc text-end">
              <button
                type="button"
                class="v-btn v-btn--text theme--light v-size--small primary--text px-1"
                onClick={viewSet}
                data-data={JSON.stringify(node?.data || {})}
              >
                <span class="v-btn__content">{i18nLocal.t('operate.view')}</span>
              </button>
            </v-list-item-subtitle>
          </v-card-actions>
        ) : ['output'].indexOf(node.data.kind) > -1 ? (
          <v-card-actions class="px-0"></v-card-actions>
        ) : ['codeset'].indexOf(node.data.kind) > -1 ? (
          <v-card-actions class="px-0">
            <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd text-left">
              <v-icon color="orange" small class="mr-1">
                mdi-source-branch
              </v-icon>
              Branch: {node.data.config ? node.data.config.branch : '-'}
              <span class="mx-2" />
            </v-list-item-subtitle>
            <v-spacer />
            <v-spacer />
          </v-card-actions>
        ) : ['job'].indexOf(node.data.kind) > -1 ? (
          <v-card-actions class="px-0">
            <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc card__desc__wd text-left">
              <span class={jobStatus.class} style={jobStatus.style} />
              <span>{props.job?.status?.state?.phase}</span>
            </v-list-item-subtitle>
          </v-card-actions>
        ) : ['workspace'].indexOf(node.data.kind) > -1 ? (
          <v-card-actions class="px-0"></v-card-actions>
        ) : (
          ''
        )}

        <v-flex class="training_card__watermark-bg"></v-flex>
        <v-flex class="training_card__watermark font-weight-medium" style={offset.style}>
          {i18nLocal.t(`tip.${node.data.kind}`)}
        </v-flex>
      </v-card>
    );
  };

  const viewer = ref(null);
  const viewSet = (e: Event): void => {
    const item = JSON.parse((e.target as HTMLElement)?.dataset?.data || '{}');
    viewer.value.open();
    viewer.value.init(item, i18nLocal.t(`tip.${item.kind}`) + ' ' + item.name);
  };

  watch(
    () => props.job,
    (newValue) => {
      if (newValue) {
        const node = [
          {
            id: 'job',
            ...newValue,
            kind: 'job',
            children: [],
          },
        ];
        setTree.value = setTree.value.concat(deepCopy(node));
        outputTree.value = outputTree.value.concat(deepCopy(node));
        getMountList();
      }
    },
    {
      deep: true,
      immediate: true,
    },
  );
</script>

<style lang="scss" scoped>
  .card {
    min-height: 500px;

    &__desc {
      line-height: 24px;

      &__wd {
        min-width: 140px;
      }
    }
  }
</style>

<style lang="scss">
  .training-tree {
    overflow-y: auto;
    overflow-x: auto;
  }

  // .horizontal .org-chart-node:not(.is-left-child-node)::before {
  //   margin-top: 1px;
  // }

  .org-chart-node-label-inner {
    padding: 0 !important;
    border-radius: 8px;
    box-shadow: 0 0 1px 0 rgb(27 19 19 / 10%);
    min-width: 350px;
  }

  .training_card {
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
      top: -46px;
      right: -55px;
      background-color: var(--primary-color);
      padding: 0;
    }

    &__watermark {
      position: absolute;
      transform: rotate(47deg);
      text-transform: uppercase;
      color: white;
      font-size: 12px;
    }
  }

  .horizontal .org-chart-node:not(.is-left-child-node):not(.is-not-child):last-child::before {
    border-bottom: 0 solid #cccccc;
    border-radius: 0 0 0 5px;
    content: url('/icon/arrow.svg');
    top: 48%;
    transform: translate(-0%, -12%);
  }

  .horizontal .only-both-tree-node > .org-chart-node-label::before {
    content: url('/icon/arrow.svg');
    border-bottom: 0 solid #cccccc;
    position: absolute;
    top: 50%;
    transform: translate(-0%, -13%);
    right: 100%;
    height: 51%;
    width: 20px;
  }

  .horizontal .is-left-child-node::after,
  .horizontal .is-left-child-node::before {
    content: '';
    position: absolute;
    border-right: 2px solid #cccccc;
    right: -5px;
    width: 20px;
    height: 50%;
  }

  .horizontal .is-left-child-node::after {
    top: 50%;
    border-top: 2px solid #cccccc;
  }

  .horizontal .is-left-child-node:last-child::before {
    border-bottom: 2px solid #cccccc;
    border-radius: 0 0 5px 0;
    right: -5px;
  }

  .horizontal .org-chart-node-children::before,
  .horizontal .org-chart-node-left-children::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 50%;
    border-top: 2px solid #cccccc;
    width: 20px;
    height: 10px;
    margin-top: -3px;
  }
</style>
