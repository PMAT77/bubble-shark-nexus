<script setup lang="ts">
import { Check, Copy, X } from '@lucide/vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const panel = usePanel()
const copied = ref(false)
const sponsorQrError = ref(false)
const contactQrError = ref(false)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

async function copyWechatId() {
  try {
    await navigator.clipboard.writeText(panel.sponsor.wechatId)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sponsor-modal-title"
      @click.self="emit('close')"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <p class="eyebrow" style="margin-bottom:6px">OPEN SOURCE &amp; SERVICES</p>
            <h3 id="sponsor-modal-title">赞赏与可选商业支持</h3>
            <p>BubbleSharkPanel Community 核心功能永久免费开源（MIT），所有面板功能无付费墙。</p>
          </div>
          <button type="button" class="modal-close" aria-label="关闭弹窗" @click="emit('close')">
            <X :size="18" aria-hidden="true" />
          </button>
        </div>

        <div class="qr-grid">
          <div class="qr-card">
            <img
              v-if="!sponsorQrError"
              :src="panel.sponsor.wechatSponsorQr"
              alt="BubbleSharkPanel 微信赞赏二维码"
              loading="lazy"
              @error="sponsorQrError = true"
            />
            <p v-else class="hint">赞赏二维码暂未加载，可在 GitHub README 查看。</p>
            <span>微信赞赏 · 支持项目持续维护</span>
          </div>

          <div class="qr-card">
            <img
              v-if="!contactQrError"
              :src="panel.sponsor.wechatContactQr"
              :alt="`微信联系：${panel.sponsor.wechatId}`"
              loading="lazy"
              @error="contactQrError = true"
            />
            <p v-else class="hint">微信联系二维码暂未加载，请搜索微信号 {{ panel.sponsor.wechatId }}。</p>
            <span>微信联系 · {{ panel.sponsor.wechatId }}</span>
          </div>
        </div>

        <div class="service-list">
          <div>
            <strong>可选付费人工服务范围：</strong>
            服务器代搭建、原有存档与旧面板迁移、私有化部署、其他 Steam 专用服务器适配、功能定制开发。
          </div>
          <div class="wechat-copy-row">
            <span>商务与人工支持联系微信：<code>{{ panel.sponsor.wechatId }}</code></span>
            <button type="button" class="button button-secondary" style="min-height:36px;padding:6px 14px;font-size:12px" @click="copyWechatId">
              <Check v-if="copied" :size="14" aria-hidden="true" />
              <Copy v-else :size="14" aria-hidden="true" />
              {{ copied ? '微信号已复制' : '复制微信号' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
