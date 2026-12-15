<script setup lang="ts">
import { Check, Copy, X } from '@lucide/vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const panel = usePanel()
const titleId = useId()
const dialogRef = ref<HTMLDialogElement | null>(null)
const copied = ref(false)
const sponsorQrError = ref(false)
const contactQrError = ref(false)

function syncDialog(isOpen: boolean) {
  const el = dialogRef.value
  if (!el) return
  if (isOpen && !el.open) {
    el.showModal()
  } else if (!isOpen && el.open) {
    el.close()
  }
}

watch(() => props.open, (isOpen) => {
  if (import.meta.client) {
    syncDialog(isOpen)
  }
})

function onDialogClose() {
  if (props.open) {
    emit('close')
  }
}

function onBackdropClick(event: MouseEvent) {
  const el = dialogRef.value
  if (!el || event.target !== el) return
  const rect = el.getBoundingClientRect()
  const inside = rect.top <= event.clientY
    && event.clientY <= rect.top + rect.height
    && rect.left <= event.clientX
    && event.clientX <= rect.left + rect.width
  if (!inside) {
    el.close()
  }
}

onMounted(() => {
  const el = dialogRef.value
  if (el && !('closedBy' in HTMLDialogElement.prototype)) {
    el.addEventListener('click', onBackdropClick)
  }
  syncDialog(props.open)
})

onBeforeUnmount(() => {
  const el = dialogRef.value
  if (el) {
    el.removeEventListener('click', onBackdropClick)
  }
})

async function copyWechatId() {
  const ok = await copyTextReliable(panel.sponsor.wechatId)
  if (!ok) {
    copied.value = false
    return
  }
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="sponsor-dialog"
    v-bind="{ closedby: 'any' }"
    :aria-labelledby="titleId"
    @close="onDialogClose"
  >
    <div class="dialog-body">
      <div class="dialog-head">
        <h3 :id="titleId">开源支持与人工服务</h3>
        <button
          type="button"
          class="dialog-close"
          aria-label="关闭弹窗"
          @click="dialogRef?.close()"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </div>

      <p class="dialog-desc">
        BubbleSharkPanel 核心功能永久免费开源（MIT）。如需服务器代搭建、复杂存档迁入、私有化部署或定制功能开发，可扫码联系微信 <code>{{ panel.sponsor.wechatId }}</code>。
      </p>

      <div class="qr-grid">
        <div class="qr-card">
          <img
            v-if="!sponsorQrError"
            :src="panel.sponsor.wechatSponsorQr"
            alt="微信赞赏二维码"
            loading="lazy"
            @error="sponsorQrError = true"
          />
          <span v-else class="qr-fallback">二维码加载受限</span>
          <strong>微信赞赏支持</strong>
        </div>

        <div class="qr-card">
          <img
            v-if="!contactQrError"
            :src="panel.sponsor.wechatContactQr"
            :alt="`微信联系二维码 ${panel.sponsor.wechatId}`"
            loading="lazy"
            @error="contactQrError = true"
          />
          <span v-else class="qr-fallback">微信号：{{ panel.sponsor.wechatId }}</span>
          <strong>微信联系：{{ panel.sponsor.wechatId }}</strong>
        </div>
      </div>

      <div class="dialog-service-box">
        <div>
          <strong>可选人工服务范围：</strong>
          服务器代搭建、既有存档迁入、私有化部署、其他 Steam 专用服务器适配与定制开发。
        </div>
        <div class="wechat-copy-row">
          <span>商务与人工支持微信：<code>{{ panel.sponsor.wechatId }}</code></span>
          <button
            type="button"
            class="copy-btn"
            :class="{ 'is-copied': copied }"
            @click="copyWechatId"
          >
            <Check v-if="copied" :size="14" aria-hidden="true" />
            <Copy v-else :size="14" aria-hidden="true" />
            {{ copied ? '已复制微信号' : '复制微信号' }}
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>
