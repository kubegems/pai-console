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
  <div
    id="terminal"
    :class="`clear-zoom-${store.state.Scale.toString().replaceAll('.', '-')}`"
    :style="{
      width: '100%',
      height: `calc(100vh - ${270 * store.state.Scale}px - 1px)`,
      backgroundColor: 'rgb(246, 246, 246)',
    }"
  />
</template>

<script lang="ts" setup>
  import { useStore } from '@kubegems/extension/store';
  import 'xterm/css/xterm.css';
  import { SERVICE_PAI } from '@kubegems/libs/constants/namespace';
  import { onUnmounted, ref, watch } from 'vue';
  import { Terminal } from 'xterm';
  import { FitAddon } from 'xterm-addon-fit';

  import { useI18n } from '../../i18n';

  const props = withDefaults(
    defineProps<{
      pod: string;
    }>(),
    {
      pod: '',
    },
  );

  const i18nLocal = useI18n();
  const store = useStore();

  const termArgs = ref({
    wsurl: '',
  });
  const termIns = ref<any>(void 0);
  const fitAddonIns = ref<any>(void 0);
  const websock = ref<any>(void 0);

  const bindTerminalResize = (term, websocket) => {
    const onTermResize = () => {
      var msg = JSON.stringify({
        type: 'resize',
        rows: term.rows,
        cols: term.cols,
      });
      websocket.send(msg);
    };
    term.onResize(onTermResize);
  };

  const bindTerminal = (term, websocket, bidirectional) => {
    term.socket = websocket;

    // 回显
    const webSocketMessage = function (ev) {
      if (ev.data instanceof ArrayBuffer) {
        try {
          const d = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(ev.data)));
          term.write(d);
        } catch (e) {
          console.log('binary frame error:', e);
        }
      } else {
        term.write(ev.data);
      }
    };
    // 心跳
    const heartBeatTimer = setInterval(function () {
      var msg = { type: 'heartbeat', input: '' };
      if (websocket && websocket.readyState === 1) {
        websocket.send(JSON.stringify(msg));
      }
    }, 20 * 1000);

    // 发数据
    const terminalData = function (data) {
      if (websocket && websocket.readyState === 1) {
        websocket.send(JSON.stringify({ type: 'input', input: data }));
      }
    };

    // 回显
    if (websocket) websocket.onmessage = webSocketMessage;

    if (bidirectional) {
      term.onData(terminalData);
    }

    // 关闭的时候处理
    if (websocket)
      websocket.addEventListener('close', function () {
        websocket.removeEventListener('message', webSocketMessage);
        delete term.socket;
        clearInterval(heartBeatTimer);
      });
  };

  const initWebSocket = (): void => {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const host = window.location.host;
    let url = `${protocol}://${host}/api/v1/proxy/cluster/${
      store.getters.Region().ClusterName
    }/custom/core/v1/namespaces/${SERVICE_PAI}/pods/${props.pod}/actions/shell?stream=true&token=${
      store.state.JWT
    }&container=downloader`;

    termArgs.value.wsurl = url;

    websock.value = new WebSocket(termArgs.value.wsurl);
    websock.value.binaryType = 'arraybuffer';

    websock.value.onopen = () => {
      initTermArgs();
    };

    websock.value.onerror = (e) => {
      console.log('ws error', e);
      doClose();
    };

    websock.value.onclose = async (e) => {
      console.log('ws close', e);
      // this.term.setOption('cursorBlink', false);
      doClose();
    };
  };

  const initTermArgs = () => {
    const term = new Terminal({
      lineHeight: 1.1,
      cursorBlink: true,
      cursorStyle: 'underline',
      fontSize: 14,
      fontFamily: "monospace, Monaco, Menlo, Consolas, 'Courier New'",
      theme: {
        background: '#f6f6f6',
        foreground: '#4D4D4C',
        cursor: '#4D4D4C',
        selectionBackground: 'rgba(222, 184, 135, 0.5)',
        black: '#000000',
        red: '#D32F2F',
        green: '#43A047',
        yellow: '#F57F17',
        blue: '#1E88E5',
        magenta: '#303F9F',
        cyan: '#00BCD4',
        white: '#FFFFFF',
        brightBlack: '#000000',
        brightRed: '#D81B60',
        brightGreen: '#9CCC65',
        brightYellow: '#FBC02D',
        brightBlue: '#29B6F6',
        brightMagenta: '#26A69A',
        brightCyan: '#3949AB',
        brightWhite: '#FFFFFF',
      },
      scrollback: 1000,
    });
    window.addEventListener('resize', windowResize);
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(document.getElementById('terminal'));
    fitAddon.fit();
    term.focus();
    termIns.value = term;
    fitAddonIns.value = fitAddon;

    bindTerminal(termIns.value, websock.value, true);
    bindTerminalResize(termIns.value, websock.value);

    var msg = JSON.stringify({
      type: 'resize',
      rows: term.rows,
      cols: term.cols,
    });
    if (websock.value && websock.value.readyState === 1) {
      websock.value.send(msg);
    }
  };

  watch(
    () => props.pod,
    (newValue) => {
      if (newValue) initWebSocket();
    },
    {
      deep: true,
      immediate: true,
    },
  );

  const windowResize = (): void => {
    fitAddonIns.value?.fit();
  };

  const doClose = (): void => {
    window.removeEventListener('resize', windowResize);
    if (termIns.value) {
      termIns.value.write(i18nLocal.t('tip.container_lost'));
      termIns.value.dispose();
    }
  };

  onUnmounted(() => {
    if ((bindTerminal as any).heartBeatTimer) clearInterval((bindTerminal as any).heartBeatTimer);
    if (websock.value) {
      websock.value.close();
    }
  });
</script>

<style lang="scss" scoped>
  .terminal {
    &__title {
      max-width: 1300px;
      overflow: hidden;
    }
  }
</style>
