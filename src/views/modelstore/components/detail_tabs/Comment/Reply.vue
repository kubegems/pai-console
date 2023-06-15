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
  import { useParams, useQuery } from '@kubegems/extension/router';
  import { useStore } from '@kubegems/extension/store';
  import { reactive, ref } from 'vue';

  import { AIBaseComment } from '../../../../../api/model';
  import CommentBaseForm from './CommentBaseForm.vue';

  const i18n = useGlobalI18n();
  const store = useStore();
  const query = useQuery();
  const params = useParams();

  const state = reactive({
    dialog: false,
    title: '',
    reply: false,
  });

  const open = (title: string): void => {
    state.dialog = true;
    state.title = title;
  };

  const comment = ref<AIBaseComment>(undefined);
  const init = (item: AIBaseComment, reply: boolean): void => {
    state.reply = reply;
    comment.value = item;
  };

  defineExpose({
    open,
    init,
  });

  const emit = defineEmits(['refresh']);
  const form = ref(null);
  const confirm = async (): Promise<void> => {
    if (form.value.validate()) {
      const data = form.value.getData();
      if (data.id) {
        await new AIBaseComment(data).updateComment(query.value.registry, query.value.kind, params.value.name);
      } else {
        await new AIBaseComment(data).addComment(query.value.registry, query.value.kind, params.value.name);
      }
      reset();
      emit('refresh', state.reply, data?.replyTo?.rootID);
    }
  };

  const reset = (): void => {
    state.dialog = false;
    form.value.reset();
    state.reply = false;
  };
</script>
