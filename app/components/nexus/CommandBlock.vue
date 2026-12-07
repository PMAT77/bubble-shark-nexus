<script setup lang="ts">
import { Check, Copy, Terminal } from '@lucide/vue'

const props = defineProps<{ command: string; label?: string }>()
const status = ref('')

watch(() => props.command, () => {
  status.value = ''
})

async function copy(command: string) {
  try {
    await navigator.clipboard.writeText(command)
    status.value = '已复制'
  } catch {
    status.value = '复制失败，请选中上方代码手动复制'
  }
}
</script>

<template>
  <div class="command-block">
    <div class="command-heading">
      <span style="display:inline-flex;align-items:center;gap:8px;min-width:0">
        <Terminal :size="13" aria-hidden="true" />
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ label || '在目标服务器终端执行' }}</span>
      </span>
      <button type="button" :class="['copy-button', { copied: status === '已复制' }]" @click="copy(command)">
        <Check v-if="status === '已复制'" :size="13" aria-hidden="true" />
        <Copy v-else :size="13" aria-hidden="true" />
        {{ status === '已复制' ? '已复制' : '复制' }}
      </button>
    </div>
    <pre tabindex="0"><code>{{ command }}</code></pre>
    <span class="sr-only" role="status">{{ status }}</span>
    <p v-if="status && status !== '已复制'" class="copy-error">{{ status }}</p>
  </div>
</template>
