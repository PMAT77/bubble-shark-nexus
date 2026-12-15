<script setup lang="ts">
import { Check, Copy, Terminal } from '@lucide/vue'

const props = defineProps<{ command: string; label?: string }>()
const status = ref('')
let resetTimer: ReturnType<typeof setTimeout> | null = null

watch(() => props.command, () => {
  status.value = ''
})

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})

async function copy(command: string) {
  const ok = await copyTextReliable(command)
  status.value = ok ? '已复制' : '复制失败，请选中上方代码手动复制'
  if (resetTimer) clearTimeout(resetTimer)
  if (ok) {
    resetTimer = setTimeout(() => {
      status.value = ''
    }, 1800)
  }
}
</script>

<template>
  <div class="code-box">
    <div class="code-bar">
      <span class="code-bar-title">
        <Terminal :size="13" aria-hidden="true" />
        <span>{{ label || '在目标服务器终端执行' }}</span>
      </span>
      <button type="button" :class="['copy-btn', { 'is-copied': status === '已复制' }]" @click="copy(command)">
        <Check v-if="status === '已复制'" :size="13" aria-hidden="true" />
        <Copy v-else :size="13" aria-hidden="true" />
        {{ status === '已复制' ? '已复制' : '复制命令' }}
      </button>
    </div>
    <pre tabindex="0"><code>{{ command }}</code></pre>
    <span class="sr-only" role="status">{{ status }}</span>
    <p v-if="status && status !== '已复制'" class="copy-error">{{ status }}</p>
  </div>
</template>
