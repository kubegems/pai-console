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
  <v-flex>
    <BaseSubTitle :title="i18n.t('form.definition', [i18nLocal.t('tip.comment')])" />
    <v-card-text class="pa-2">
      <v-form ref="form" v-model="state.valid" lazy-validation @submit.prevent>
        <v-row>
          <v-col v-if="!reply" cols="12">
            <label class="v-label theme--light">{{ i18nLocal.t('tip.user_comment') }}</label>
            <v-rating
              v-model="obj.rating"
              background-color="orange lighten-3"
              color="orange"
              dense
              :rules="objRules.rating"
            />
          </v-col>
          <v-col cols="12">
            <v-textarea
              v-model="obj.content"
              auto-grow
              :label="reply ? i18nLocal.t('operate.reply_c', [i18nLocal.t('tip.comment')]) : i18nLocal.t('tip.comment')"
              :rules="objRules.content"
            />
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-flex>
</template>

<script lang="ts" setup>
  import { AIModelComment } from '@kubegems/api/typed/ai_model';
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { required } from '@kubegems/extension/ruler';
  import { deepCopy } from '@kubegems/libs/utils/helpers';
  import { reactive, ref, watch } from 'vue';

  import { useI18n } from '../../../i18n';

  const props = withDefaults(
    defineProps<{
      item?: AIModelComment;
      reply?: boolean;
    }>(),
    {
      item: undefined,
      reply: false,
    },
  );

  const i18nLocal = useI18n();
  const i18n = useGlobalI18n();

  const state = reactive({
    valid: false,
  });

  const obj = ref<AIModelComment>(
    new AIModelComment({
      rating: 0,
      content: '',
      postID: '',
      replyID: '',
    }),
  );
  const objRules = {
    rating: [required],
    content: [required],
  };

  const form = ref(null);
  const setData = (data: AIModelComment): void => {
    obj.value = deepCopy(data);
    if (form.value) {
      form.value.resetValidation();
    }
  };

  const getData = (): AIModelComment => {
    return obj.value;
  };

  const validate = (): boolean => {
    return form.value.validate(true);
  };

  const reset = (): void => {
    form.value.resetValidation();
    obj.value = new AIModelComment({
      rating: 0,
      content: '',
      postID: '',
      replyID: '',
    });
  };

  defineExpose({
    setData,
    getData,
    validate,
    reset,
  });

  watch(
    () => props.item,
    async (newValue) => {
      if (!newValue) return;
      setData(newValue);
    },
    { immediate: true, deep: true },
  );
</script>
