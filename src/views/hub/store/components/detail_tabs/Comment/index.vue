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
  <div id="model__comment" class="comment" :style="{ height: `${height}px`, overflowY: 'auto' }">
    <div v-scroll:#model__comment="_.debounce(scrolled, 50)">
      <v-card v-for="(item, index) in items" :key="index" class="mt-3" flat>
        <v-card-text class="pa-0">
          <v-flex class="kubegems__top-right mt-2">
            <v-menu left>
              <template #activator="{ on }">
                <v-btn icon>
                  <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="pa-2 text-center">
                  <v-flex v-if="store.state.User.Username === item.username">
                    <v-btn color="primary" small text @click="editCommnet(item)">
                      {{ i18n.t('operate.edit') }}
                    </v-btn>
                  </v-flex>
                  <v-flex>
                    <v-btn color="primary" small text @click="replyCommnet(item, item.name)">
                      {{ i18nLocal.t('operate.reply') }}
                    </v-btn>
                  </v-flex>
                  <v-flex v-if="store.state.User.Username === item.username">
                    <v-btn color="error" small text @click="removeComment(item)">
                      {{ i18n.t('operate.delete') }}
                    </v-btn>
                  </v-flex>
                </v-card-text>
              </v-card>
            </v-menu>
          </v-flex>
          <div class="d-flex flex-row comment-row mt-0">
            <div class="comment-text w-100 pa-4 px-6 pb-0">
              <div class="mb-2">
                <v-avatar color="primary" size="50">
                  <span class="white--text text-h6">{{ item.username ? item.username[0].toUpperCase() : '' }}</span>
                </v-avatar>
                <span class="text-subtitle-1 mx-2 font-weight-medium">{{ item.username }}</span>
                <span class="text-muted text-caption kubegems__text">
                  {{ moment(item.created, 'YYYY-MM-DDTHH:mm:ssZ').fromNow() }}
                  {{ i18nLocal.t('operate.publish_comment') }}
                </span>
              </div>
              <v-rating
                v-if="!item.replyTo"
                background-color="orange lighten-3"
                class="float-right mt-1"
                color="orange"
                dense
                readonly
                small
                :value="item.rating"
              />
              <div class="d-block text-subtitle-2 font-weight-regular mt-3 kubegems__text">{{ item.content }}</div>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="px-4 pt-1">
          <v-spacer />
          <v-btn color="primary" depressed small text @click="showReply(item, index)">
            <v-icon left small>{{ item.expand ? 'mdi-chevron-double-up' : 'mdi-comment-text-outline' }}</v-icon>
            {{ item.repliesCount || 0 }} {{ i18nLocal.t('operate.reply') }}
          </v-btn>
        </v-card-actions>

        <v-expand-transition>
          <div v-show="item.expand" class="ma-0 pa-0 px-8 pb-3">
            <div v-for="(reply, i) in replyItems" :key="i" class="my-1 comment__reply">
              <v-divider />
              <v-flex class="kubegems__top-right mt-1">
                <v-menu left>
                  <template #activator="{ on }">
                    <v-btn icon>
                      <v-icon color="primary" small v-on="on"> mdi-dots-vertical </v-icon>
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-text class="pa-2 text-center">
                      <v-flex v-if="store.state.User.Username === item.username">
                        <v-btn color="primary" small text @click="editCommnet(reply, true)">
                          {{ i18n.t('operate.edit') }}
                        </v-btn>
                      </v-flex>
                      <v-flex>
                        <v-btn color="primary" small text @click="replyCommnet(reply, item.name)">
                          {{ i18nLocal.t('operate.reply') }}
                        </v-btn>
                      </v-flex>
                      <v-flex v-if="store.state.User.Username === item.username">
                        <v-btn color="error" small text @click="removeComment(reply, true, item.name)">
                          {{ i18n.t('operate.delete') }}
                        </v-btn>
                      </v-flex>
                    </v-card-text>
                  </v-card>
                </v-menu>
              </v-flex>
              <div class="ma-2">
                <v-avatar color="primary" size="24">
                  <span class="white--text text-body-1">
                    {{ reply.username ? reply.username[0].toUpperCase() : '' }}
                  </span>
                </v-avatar>
                <span class="text-subtitle-2 mx-2 font-weight-medium kubegems__text">{{ reply.username }}</span>
                <span class="text-muted text-caption kubegems__text">
                  {{ moment(reply.created, 'YYYY-MM-DDTHH:mm:ssZ').fromNow() }}
                  {{ i18nLocal.t('operate.publish_reply') }}
                </span>
              </div>
              <div
                v-if="reply.replyTo && item.name !== reply.replyTo.name"
                class="comment__reply__content grey lighten-4 rounded mx-4 px-3 kubegems__text"
              >
                <div>
                  {{ reply.replyTo.username }} {{ i18nLocal.t('tip.published_at') }}
                  {{ moment(reply.replyTo.created).format('lll') }}
                </div>
                “{{ reply.replyTo.content }}”
              </div>
              <div class="d-block my-2 text-subtitle-2 font-weight-regular mt-3 mx-2 kubegems__text">
                {{ reply.content }}
              </div>
            </div>
          </div>
        </v-expand-transition>
      </v-card>
    </div>

    <div v-if="loading" class="my-3 py-2 text-center card__scroll__loading">
      <BaseDropProgress :progress="config.layout.PLATFORM" />
    </div>

    <v-btn
      v-if="offsetTop"
      bottom
      class="comment__top"
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="goToTop"
    >
      <v-icon>mdi-chevron-double-up</v-icon>
    </v-btn>

    <v-btn
      bottom
      class="comment__add"
      color="primary"
      direction="left"
      fab
      fixed
      right
      transition="slide-x-reverse-transition"
      @click="addComment"
    >
      <v-icon>mdi-plus</v-icon>
    </v-btn>

    <Reply ref="reply" @refresh="refresh" />
  </div>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import config from '@kubegems/libs/constants/global';
  import _ from 'lodash';
  import moment from 'moment';
  import { ComputedRef, computed, onMounted, reactive, ref } from 'vue';

  import { AIHunPaginationRequest, HubRepositoryComment, HubRepositoryDiscussion } from '../../../../../../api/hub';
  import { useI18n } from '../../../i18n';
  import Reply from './Reply.vue';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();
  const query = useQuery();

  const height: ComputedRef<number> = computed(() => {
    return parseInt(((window.innerHeight - 202) / store.state.Scale).toString());
  });

  let pagination: AIHunPaginationRequest = reactive<AIHunPaginationRequest>({
    limit: 10,
    continue: '',
  });
  const items = ref<HubRepositoryDiscussion[]>([]);

  const expandIndex = ref<number>(-1);
  const getModelCommentList = async (): Promise<void> => {
    const _data = await new HubRepositoryDiscussion().getDiscussionList(query.value.project, query.value.repository, {
      noprocessing: true,
      ...pagination,
    });
    _data.items = _data.items.map((d, index) => {
      return new HubRepositoryDiscussion({
        ...d,
        expand: expandIndex.value === index,
      });
    });
    if (!pagination.continue && items.value.length <= pagination.limit) {
      items.value = _data.items;
      goToTop();
    } else {
      items.value = items.value.concat(_data.items);
    }
  };

  const replyItems = ref<HubRepositoryComment[]>([]);
  const getModelReplyList = async (disscussion: string): Promise<void> => {
    const data = await new HubRepositoryComment().getCommentList(
      query.value.project,
      query.value.repository,
      disscussion,
      {
        noprocessing: true,
      },
    );
    replyItems.value = data.items;
  };

  const showReply = async (item: HubRepositoryDiscussion, index: number): Promise<void> => {
    const discussion = items.value[index];
    if (discussion.expand) {
      discussion.expand = false;
      expandIndex.value = -1;
    } else {
      await getModelReplyList(item.name);
      discussion.expand = true;
      expandIndex.value = index;
    }
    items.value = items.value.map((c, i) => {
      return new HubRepositoryDiscussion({
        ...c,
        expand: i === index && discussion.expand,
      });
    });
  };

  const reply = ref<any>(null);
  const addComment = (): void => {
    reply.value.open(i18n.t('operate.add_c', [i18nLocal.t('tip.comment')]));
  };

  const replyCommnet = (item: HubRepositoryComment | HubRepositoryDiscussion, discussion = ''): void => {
    const data = {
      content: '',
      name: '',
      replyTo: item,
    };
    reply.value.init(data, true, discussion);
    reply.value.open(i18nLocal.t('operate.reply_c', [i18nLocal.t('tip.comment')]));
  };

  const emit = defineEmits(['refresh']);
  const refresh = (reply: boolean, comment: string): void => {
    if (reply) {
      getModelReplyList(comment);
    }
    pagination.continue = '';
    getModelCommentList();
    emit('refresh');
  };

  const editCommnet = (item: HubRepositoryComment | HubRepositoryDiscussion, rep = false): void => {
    reply.value.init(item, rep, item.replyTo?.name);
    reply.value.open(i18n.t('operate.edit_c', [i18nLocal.t('tip.comment')]));
  };

  const removeComment = (
    item: HubRepositoryComment | HubRepositoryDiscussion,
    reply = false,
    discussion = '',
  ): void => {
    store.commit('SET_CONFIRM', {
      title: i18n.t('operate.delete_c', [i18nLocal.t('tip.comment')]),
      content: {
        text: i18n.t('operate.delete_c', [i18nLocal.t('tip.comment')]),
        type: 'confirm',
      },
      param: { item, reply, discussion },
      doFunc: async (param) => {
        if (reply) {
          await new HubRepositoryComment(param.item).deleteComment(
            query.value.project,
            query.value.repository,
            param.discussion,
          );
        } else {
          await new HubRepositoryDiscussion(param.item).deleteDiscussion(query.value.project, query.value.repository);
        }
        refresh(param.reply, param.discussion);
      },
    });
  };

  const offsetTop = ref<number>(0);
  const loading = ref<boolean>(false);
  const scrolled = (e): void => {
    offsetTop.value = e.target.scrollTop;
    if (e.target.scrollTop + document?.getElementById('model__comment')?.clientHeight >= e.target.scrollHeight - 1) {
      if (!pagination.continue) return;
      loading.value = true;
      getModelCommentList();
      loading.value = false;
    }
  };

  const goToTop = (): void => {
    const container = document.getElementById('model__comment');
    container?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  onMounted(() => {
    getModelCommentList();
  });
</script>

<style lang="scss" scoped>
  .comment {
    position: relative;
    overflow-y: auto;

    &__reply {
      position: relative;

      &__content {
        line-height: 30px;
        font-style: italic;
        font-size: 14px;
      }
    }

    &__top {
      bottom: 130px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }

    &__add {
      bottom: 75px;
      right: 20px;
      z-index: 15;
      height: 45px;
      width: 45px;
      border-radius: 45px;
    }
  }
</style>
