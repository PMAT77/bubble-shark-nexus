<script setup lang="ts">
import { ArrowUpRight, CodeXml, Menu, Moon, Sun, X } from '@lucide/vue'

const panel = usePanel()
const { theme, toggleTheme } = useTheme()
const sharkMaskUrl = useAssetUrl('logo/shark.png')
const menuOpen = ref(false)
const route = useRoute()

watch(() => route.path, () => {
  menuOpen.value = false
})
</script>

<template>
  <div class="site-shell">
    <a class="skip-link" href="#main-content">跳至主要内容</a>
    <header class="site-header">
      <div class="container header-inner">
        <NuxtLink to="/" class="brand" aria-label="BubbleShark Nexus 首页">
          <span class="brand-mark-box" aria-hidden="true">
            <span class="shark-mask brand-mark" :style="{ '--shark-mask': `url('${sharkMaskUrl}')` }" />
          </span>
          <span>
            BubbleShark
            <span class="brand-subtitle">NEXUS</span>
          </span>
        </NuxtLink>

        <div class="header-mobile-actions">
          <button
            class="theme-toggle"
            type="button"
            :aria-label="theme === 'dark' ? '切换至深海海雾浅色模式' : '切换至深渊声呐暗色模式'"
            :title="theme === 'dark' ? '切换至浅色模式' : '切换至暗色模式'"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" :size="18" aria-hidden="true" />
            <Moon v-else :size="18" aria-hidden="true" />
          </button>
          <button
            class="mobile-menu"
            type="button"
            :aria-expanded="menuOpen"
            aria-controls="site-nav"
            :aria-label="menuOpen ? '关闭导航' : '打开导航'"
            @click="menuOpen = !menuOpen"
          >
            <X v-if="menuOpen" :size="20" aria-hidden="true" />
            <Menu v-else :size="20" aria-hidden="true" />
          </button>
        </div>

        <nav id="site-nav" :class="['site-nav', { 'is-open': menuOpen }]" aria-label="主导航">
          <NuxtLink to="/" class="nav-link">首页</NuxtLink>
          <NuxtLink to="/install" class="nav-link">安装中心</NuxtLink>
          <NuxtLink to="/faq" class="nav-link">FAQ</NuxtLink>
          <NuxtLink to="/changelog" class="nav-link">更新日志</NuxtLink>

          <span class="nav-divider" aria-hidden="true" />

          <button
            class="theme-toggle"
            type="button"
            :aria-label="theme === 'dark' ? '切换至深海海雾浅色模式' : '切换至深渊声呐暗色模式'"
            :title="theme === 'dark' ? '切换至浅色模式' : '切换至暗色模式'"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" :size="17" aria-hidden="true" />
            <Moon v-else :size="17" aria-hidden="true" />
          </button>

          <a :href="panel.repositoryUrl" target="_blank" rel="noopener noreferrer" class="nav-link">
            <CodeXml :size="16" aria-hidden="true" />
            GitHub
          </a>
          <a :href="panel.demoUrl" target="_blank" rel="noopener noreferrer" class="nav-demo">
            在线体验
            <ArrowUpRight :size="15" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>

    <main id="main-content"><slot /></main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <NuxtLink to="/" class="footer-brand">BubbleShark Nexus</NuxtLink>
            <p class="footer-desc">
              BubbleSharkPanel 官方入口、安装中心与知识库。面向《饥荒联机版》自托管服主，核心功能永久免费开源（MIT）。
            </p>
            <NexusReleaseBadge />
          </div>

          <div>
            <p class="footer-col-title">站点导航</p>
            <ul class="footer-links">
              <li><NuxtLink to="/">首页</NuxtLink></li>
              <li><NuxtLink to="/install">安装中心</NuxtLink></li>
              <li><NuxtLink to="/faq">常见问题</NuxtLink></li>
              <li><NuxtLink to="/changelog">更新日志</NuxtLink></li>
              <li><a :href="panel.demoUrl" target="_blank" rel="noopener noreferrer">只读在线体验</a></li>
            </ul>
          </div>

          <div>
            <p class="footer-col-title">上游权威文档（{{ panel.version }}）</p>
            <ul class="footer-links">
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/install-docker.md`" target="_blank" rel="noopener noreferrer">Docker 安装</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/install-nas.md`" target="_blank" rel="noopener noreferrer">NAS 单容器</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/install-native.md`" target="_blank" rel="noopener noreferrer">Native 安装</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/migrate-from-other-panel.md`" target="_blank" rel="noopener noreferrer">存档迁移</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/MEMORY.md`" target="_blank" rel="noopener noreferrer">内存档位</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/GLOSSARY.md`" target="_blank" rel="noopener noreferrer">术语表</a></li>
              <li><a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/reference.md`" target="_blank" rel="noopener noreferrer">参数速查</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© 2026 BubbleSharkPanel · MIT License · 为 DST 服主而建</span>
          <span>数据基线锁定 {{ panel.version }} ({{ panel.sourceRef.slice(0, 7) }})</span>
        </div>
      </div>
    </footer>
  </div>
</template>
