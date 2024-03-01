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
  <div v-highlight class="markdown-body" :style="{ fontFamily: 'monospace' }" v-html="html" />
</template>

<script lang="ts" setup>
  import MarkdownIt from 'markdown-it';
  import { ComputedRef, computed } from 'vue';

  const props = withDefaults(
    defineProps<{
      content?: string;
    }>(),
    {
      content: '',
    },
  );

  const md = new MarkdownIt();
  const html: ComputedRef<string> = computed(() => {
    let content = props.content;
    if (content) {
      try {
        const reg = new RegExp('^(---(\\n|\.)*?---)', 'gi');
        content = content?.replaceAll(reg, '');
      } catch (e) {
        console.log(e);
      }
    }
    const res = md.render(content);
    return htmlDecodeByRegExp(res);
  });

  const htmlDecodeByRegExp = (str: string): string => {
    var s = '';
    if (str.length == 0) return '';
    s = str.replace(/&amp;/g, '&');
    s = s.replace(/&lt;/g, '<');
    s = s.replace(/&gt;/g, '>');
    s = s.replace(/&nbsp;/g, ' ');
    s = s.replace(/&#39;/g, "'");
    s = s.replace(/&quot;/g, '"');

    return s;
  };
</script>
