<script setup lang="ts">
import { Menu, X } from '@lucide/vue'

const panel = usePanel()
const route = useRoute()

const logoUrl = useAssetUrl('logo/shark.png')
const menuOpen = ref(false)
const sponsorOpen = ref(false)
const qqCopied = ref(false)
let qqTimer: ReturnType<typeof setTimeout> | null = null

watch(() => route.path, () => {
  menuOpen.value = false
})

onBeforeUnmount(() => {
  if (qqTimer) clearTimeout(qqTimer)
})

async function copyQqGroup() {
  const ok = await copyTextReliable(panel.qqGroup)
  if (!ok) {
    qqCopied.value = false
    return
  }
  qqCopied.value = true
  if (qqTimer) clearTimeout(qqTimer)
  qqTimer = setTimeout(() => {
    qqCopied.value = false
  }, 1800)
}
</script>

<template>
  <div class="site-shell">
    <a class="skip-link" href="#main-content">跳至正文内容</a>

    <header class="site-header">
      <div class="wrap header-inner">
        <NuxtLink to="/" class="brand" aria-label="BubbleSharkPanel 返回首页">
          <img :src="logoUrl" alt="BubbleSharkPanel 图标" width="28" height="28" />
          <span>BubbleSharkPanel</span>
        </NuxtLink>

        <nav id="site-nav" :class="['nav-links', { 'is-mobile-open': menuOpen }]" aria-label="主导航">
          <NuxtLink to="/" class="nav-link" @click="menuOpen = false">首页</NuxtLink>
          <NuxtLink to="/install" class="nav-link" @click="menuOpen = false">安装中心</NuxtLink>
          <NuxtLink to="/faq" class="nav-link" @click="menuOpen = false">FAQ</NuxtLink>
          <NuxtLink to="/changelog" class="nav-link" @click="menuOpen = false">更新日志</NuxtLink>
          <a
            class="nav-link"
            :href="panel.repositoryUrl"
            target="_blank"
            rel="noopener noreferrer"
            @click="menuOpen = false"
          >
            GitHub ↗
          </a>
        </nav>

        <button
          class="mobile-menu-btn"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="site-nav"
          :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          @click="menuOpen = !menuOpen"
        >
          <X v-if="menuOpen" :size="20" aria-hidden="true" />
          <Menu v-else :size="20" aria-hidden="true" />
        </button>
      </div>
    </header>

    <main id="main-content"><slot /></main>

    <footer class="site-footer">
      <div class="wrap">
        <div class="footer-top">
          <div class="footer-brand">
            <img :src="logoUrl" alt="" width="20" height="20" />
            <strong>BubbleSharkPanel</strong>
            <span aria-hidden="true">·</span>
            <span>开源自托管饥荒专用服面板</span>
          </div>

          <div class="footer-links">
            <button
              type="button"
              :class="{ 'is-copied': qqCopied }"
              @click="copyQqGroup"
            >
              {{ qqCopied ? `已复制群号：${panel.qqGroup}` : `QQ 交流群：${panel.qqGroup}` }}
            </button>
            <a :href="`${panel.repositoryUrl}/issues`" target="_blank" rel="noopener noreferrer">提交反馈</a>
            <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/SECURITY.md`" target="_blank" rel="noopener noreferrer">安全策略</a>
            <button type="button" @click="sponsorOpen = true">赞赏与人工服务</button>
          </div>
        </div>

        <div class="footer-bottom">
          <span class="tabular-nums">MIT License · 对齐上游发布基线 {{ panel.version }} ({{ panel.sourceRef.slice(0, 7) }})</span>
          <div class="footer-friends">
            <span>友情链接：</span>
            <a href="https://fantastic-admin.hurui.me" target="_blank" rel="noopener noreferrer">
              Fantastic-admin 面向AI编程的管理系统框架 ↗
            </a>
          </div>
        </div>
      </div>

      <NexusSponsorModal :open="sponsorOpen" @close="sponsorOpen = false" />
    </footer>
  </div>
</template>
