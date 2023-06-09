<template>
  <BasePanel
    v-model="state.panel"
    bg-color="#EEF5FA"
    icon="mdi-share-variant"
    :title="state.title"
    :width="`50%`"
    @dispose="dispose"
  >
    <template #content>
      <v-card class="mb-3 rounded-0 rounded-b">
        <v-card-text class="pa-3">
          <v-tabs v-model="tab" class="rounded-t" height="30">
            <v-tab v-for="item in tabItems" :key="item.value">
              <BaseLogo class="mr-2" :icon-name="item.icon" :ml="0" :mt="1" :width="20" />
              {{ item.text }}
            </v-tab>
          </v-tabs>
          <div class="mt-2">
            <v-text-field dense flat full-width hide-details prepend-inner-icon="mdi-magnify" solo />
          </div>
        </v-card-text>
      </v-card>

      <div class="mx-3" :style="{ height: `${height}px`, overflow: 'auto' }">
        <v-row class="mt-0">
          <v-col v-for="(item, index) in data" :key="index" class="pt-0" cols="6">
            <v-hover #default="{ hover }">
              <v-card class="mx-auto card__pos" :elevation="hover ? 5 : 0" flat height="100%">
                <v-list-item class="mb-5" three-line>
                  <v-list-item-avatar size="80" tile>
                    <BaseLogo default-logo="model" icon-name="huggingface" :ml="0" :width="60" />
                  </v-list-item-avatar>
                  <v-list-item-content>
                    <v-list-item-title class="text-subtitle-1 mb-3 card__title">
                      <a @click.stop>{{ item.name }}</a>
                      <v-icon v-if="item.recomment >= 80" color="error">mdi-fire</v-icon>
                    </v-list-item-title>

                    <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                      {{ i18n.t('resource.type') }} : {{ item.task }}
                    </v-list-item-subtitle>
                    <v-list-item-subtitle class="text-body-2 text--lighten-4 card__desc">
                      {{ i18nLocal.t('tip.last_update_at') }} :
                      {{ item.lastModified ? moment(item.lastModified).format('lll') : i18n.t('data.unknown') }}
                    </v-list-item-subtitle>
                    <v-list-item-subtitle
                      v-if="item.downloads > -1 || item.likes > -1"
                      class="text-body-2 text--lighten-4 card__desc"
                    >
                      <v-icon v-if="item.downloads > -1" color="grey" small>mdi-download</v-icon>
                      11m
                      <span class="mx-2" />
                      <v-icon v-if="item.likes > -1" color="orange" small>mdi-heart</v-icon>
                      1.1k
                    </v-list-item-subtitle>
                  </v-list-item-content>
                </v-list-item>
                <v-card-actions
                  class="pl-4 pr-2 py-0 mb-2"
                  :style="{ position: 'absolute', bottom: '0', width: '100%' }"
                >
                  <div>
                    <v-rating
                      background-color="orange lighten-3"
                      color="orange"
                      dense
                      half-increments
                      readonly
                      small
                      :value="item.rating ? item.rating.rating : 0"
                    />
                  </div>
                  <v-spacer />
                </v-card-actions>
              </v-card>
            </v-hover>
          </v-col>
        </v-row>
      </div>
    </template>
  </BasePanel>
</template>

<script lang="ts" setup>
  import { useGlobalI18n } from '@kubegems/extension/i18n';
  import { useStore } from '@kubegems/extension/store';
  import moment from 'moment';
  import { ComputedRef, computed, reactive, ref } from 'vue';

  import { useI18n } from './i18n';

  const i18n = useGlobalI18n();
  const i18nLocal = useI18n();
  const store = useStore();

  const state = reactive({
    panel: false,
    title: '',
  });

  const height: ComputedRef<number> = computed(() => {
    return (window.innerHeight - 160) / store.state.Scale;
  });

  const tab = ref(0);
  const tabItems = [
    { text: '全部', value: 'modelset', icon: 'mdi:cube' },
    { text: '平台', value: 'dataset', icon: 'kubegems' },
    { text: 'Hugging Face', value: 'datase', icon: 'huggingface' },
  ];

  const dispose = (): void => {
    return;
  };

  const open = (title: string): void => {
    state.title = title;
    state.panel = true;
  };
  defineExpose({
    open,
  });

  const data = [
    {
      source: 'huggingface',
      name: 'gpt2',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'tflite',
        'rust',
        'safetensors',
        'gpt2',
        'text-generation',
        'en',
        'doi:10.57967/hf/0039',
        'transformers',
        'exbert',
        'license:mit',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 22933761,
      task: 'text-generation',
      likes: 876,
      versions: null,
      recomment: 88,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2022-12-16T15:44:21Z',
      enabled: true,
      annotations: null,
      rating: {
        id: 'huggingface/gpt2',
        rating: 5,
        count: 1,
        total: 5,
      },
    },
    {
      source: 'huggingface',
      name: 't5-base',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'rust',
        'safetensors',
        't5',
        'text2text-generation',
        'en',
        'fr',
        'ro',
        'de',
        'dataset:c4',
        'arxiv:1805.12471',
        'arxiv:1708.00055',
        'arxiv:1704.05426',
        'arxiv:1606.05250',
        'arxiv:1808.09121',
        'arxiv:1810.12885',
        'arxiv:1905.10044',
        'arxiv:1910.09700',
        'transformers',
        'summarization',
        'translation',
        'license:apache-2.0',
        'autotrain_compatible',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 6148935,
      task: 'translation',
      likes: 183,
      versions: null,
      recomment: 87,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2023-04-06T13:42:36Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
    {
      source: 'huggingface',
      name: 'bert-base-uncased',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'rust',
        'safetensors',
        'bert',
        'fill-mask',
        'en',
        'dataset:bookcorpus',
        'dataset:wikipedia',
        'arxiv:1810.04805',
        'transformers',
        'exbert',
        'license:apache-2.0',
        'autotrain_compatible',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 49477783,
      task: 'fill-mask',
      likes: 714,
      versions: null,
      recomment: 80,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2022-11-16T15:15:39Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
    {
      source: 'huggingface',
      name: 'albert-base-v2',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'rust',
        'safetensors',
        'albert',
        'fill-mask',
        'en',
        'dataset:bookcorpus',
        'dataset:wikipedia',
        'arxiv:1909.11942',
        'transformers',
        'license:apache-2.0',
        'autotrain_compatible',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 3865788,
      task: 'fill-mask',
      likes: 49,
      versions: null,
      recomment: 10,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2023-04-06T13:39:39Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
    {
      source: 'huggingface',
      name: 'xlm-roberta-base',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'onnx',
        'safetensors',
        'xlm-roberta',
        'fill-mask',
        'multilingual',
        'af',
        'am',
        'ar',
        'as',
        'az',
        'be',
        'bg',
        'bn',
        'br',
        'bs',
        'ca',
        'cs',
        'cy',
        'da',
        'de',
        'el',
        'en',
        'eo',
        'es',
        'et',
        'eu',
        'fa',
        'fi',
        'fr',
        'fy',
        'ga',
        'gd',
        'gl',
        'gu',
        'ha',
        'he',
        'hi',
        'hr',
        'hu',
        'hy',
        'id',
        'is',
        'it',
        'ja',
        'jv',
        'ka',
        'kk',
        'km',
        'kn',
        'ko',
        'ku',
        'ky',
        'la',
        'lo',
        'lt',
        'lv',
        'mg',
        'mk',
        'ml',
        'mn',
        'mr',
        'ms',
        'my',
        'ne',
        'nl',
        'no',
        'om',
        'or',
        'pa',
        'pl',
        'ps',
        'pt',
        'ro',
        'ru',
        'sa',
        'sd',
        'si',
        'sk',
        'sl',
        'so',
        'sq',
        'sr',
        'su',
        'sv',
        'sw',
        'ta',
        'te',
        'th',
        'tl',
        'tr',
        'ug',
        'uk',
        'ur',
        'uz',
        'vi',
        'xh',
        'yi',
        'zh',
        'arxiv:1911.02116',
        'transformers',
        'exbert',
        'license:mit',
        'autotrain_compatible',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 20560743,
      task: 'fill-mask',
      likes: 242,
      versions: null,
      recomment: 7,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2023-04-07T12:46:17Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
    {
      source: 'huggingface',
      name: 'openai/clip-vit-large-patch14',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'clip',
        'zero-shot-image-classification',
        'arxiv:2103.00020',
        'arxiv:1908.04913',
        'transformers',
        'vision',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 11755798,
      task: 'zero-shot-image-classification',
      likes: 36,
      versions: null,
      recomment: 1,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2022-10-04T09:41:01Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
    {
      source: 'huggingface',
      name: 'distilbert-base-uncased',
      tags: [
        'pytorch',
        'tf',
        'jax',
        'rust',
        'safetensors',
        'distilbert',
        'fill-mask',
        'en',
        'dataset:bookcorpus',
        'dataset:wikipedia',
        'arxiv:1910.01108',
        'transformers',
        'exbert',
        'license:apache-2.0',
        'autotrain_compatible',
        'has_space',
      ],
      author: '',
      license: '',
      framework: 'transformers',
      paper: null,
      downloads: 9493834,
      task: 'fill-mask',
      likes: 173,
      versions: null,
      recomment: 0,
      recommentContent: '',
      createAt: null,
      updateAt: null,
      lastModified: '2022-11-16T15:16:54Z',
      enabled: true,
      annotations: null,
      rating: null,
    },
  ];
</script>
