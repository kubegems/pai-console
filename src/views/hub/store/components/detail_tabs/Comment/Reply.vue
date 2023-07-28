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
  <BaseDialog v-model="state.dialog" icon="mdi-comment" :title="state.title" :width="500" @reset="reset">
    <template #content>
      <CommentBaseForm ref="form" :item="comment" :reply="state.reply" />
    </template>
    <template #action>
      <v-btn class="float-right" color="primary" :loading="store.state.Circular" text @click="confirm">
        {{ i18n.t('operate.confirm') }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { HubRepositoryComment, HubRepositoryDiscussion } from '../../../../../../api/hub';
  import CommentBaseForm from './CommentBaseForm.vue';

  const i18n = useGlobalI18n();
  const store = useStore();
  const query = useQuery();

  const state = reactive({
    dialog: false,
    title: '',
    reply: false,
    discussion: '',
  });

  const open = (title: string): void => {
    state.dialog = true;
    state.title = title;
  };

  const comment = ref<HubRepositoryComment>(new HubRepositoryComment());
  const init = (item: HubRepositoryComment, reply: boolean, discussion: string): void => {
    state.reply = reply;
    comment.value = item;
    state.discussion = discussion;
  };

  defineExpose({
    open,
    init,
  });

  const emit = defineEmits(['refresh']);
  const form = ref<any>(null);
  const confirm = async (): Promise<void> => {
    if (form.value.validate()) {
      const data = form.value.getData();
      data.username = store.state.User.Username;
      if (data.name) {
        if (state.reply) {
          await new HubRepositoryComment(data).updateComment(
            query.value.project,
            query.value.repository,
            state.discussion,
          );
        } else {
          await new HubRepositoryDiscussion(data).updateDiscussion(query.value.project, query.value.repository);
        }
      } else {
        if (state.reply) {
          await new HubRepositoryComment(data).addComment(
            query.value.project,
            query.value.repository,
            state.discussion,
          );
        } else {
          await new HubRepositoryDiscussion(data).addDiscussion(query.value.project, query.value.repository);
        }
      }
      emit('refresh', state.reply, state.discussion);
      reset();
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.reset();
    state.reply = false;
    state.discussion = '';
  };
</script>
