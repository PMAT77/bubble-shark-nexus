<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { buildWindowsDownloadUrls } from '~~/shared/utils/install-command'

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'lg'
    align?: 'right' | 'center'
    primaryLabel?: string
  }>(),
  {
    size: 'sm',
    align: 'right',
    primaryLabel: '下载 Windows 安装版'
  }
)

const panel = usePanel()
const route = useDownloadRoute()
const installMode = useInstallMode()
const vueRoute = useRoute()

const menuId = useId()
const isOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)

const windowsUrls = computed(() => buildWindowsDownloadUrls(panel, route.value))

function closeMenu(restoreFocus = false) {
  if (!isOpen.value) return
  isOpen.value = false
  if (restoreFocus) {
    nextTick(() => triggerRef.value?.focus())
  }
}

function toggleMenu() {
  isOpen.value = !isOpen.value
}

async function jumpToInstallMode(mode: 'nas' | 'docker' | 'native') {
  installMode.value = mode
  closeMenu(false)
  if (vueRoute.path === '/') {
    const target = document.getElementById('install')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
      return
    }
  }
  await navigateTo({ path: '/install', query: { mode } })
}

function onDocumentClick(event: MouseEvent) {
  if (!isOpen.value || !rootRef.value) return
  if (event.target instanceof Node && !rootRef.value.contains(event.target)) {
    closeMenu(false)
  }
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    closeMenu(true)
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <div ref="rootRef" :class="['split-cta', { 'split-cta--lg': props.size === 'lg' }]">
    <a class="split-primary" :href="windowsUrls.setupUrl">
      {{ props.primaryLabel }}
    </a>
    <button
      ref="triggerRef"
      class="split-caret"
      type="button"
      :aria-label="props.size === 'lg' ? '展开全部安装选项' : '选择其他平台与安装包'"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      @click.stop="toggleMenu"
    >
      <ChevronDown :size="props.size === 'lg' ? 16 : 14" aria-hidden="true" />
    </button>

    <div
      :id="menuId"
      :class="[
        'split-dropdown',
        { 'split-dropdown--left': props.align === 'center', 'is-open': isOpen }
      ]"
      :hidden="!isOpen"
      @click.stop
    >
      <div class="dropdown-route-bar" role="group" aria-label="下载网络线路">
        <button
          type="button"
          :class="['route-pill', { 'is-active': route === 'cn' }]"
          :aria-pressed="route === 'cn'"
          @click="route = 'cn'"
        >
          国内加速
        </button>
        <button
          type="button"
          :class="['route-pill', { 'is-active': route === 'global' }]"
          :aria-pressed="route === 'global'"
          @click="route = 'global'"
        >
          GitHub 直连
        </button>
      </div>

      <a class="dropdown-item" :href="windowsUrls.setupUrl" @click="closeMenu(false)">
        <span>Windows 安装版</span>
        <small>.exe</small>
      </a>
      <a class="dropdown-item" :href="windowsUrls.portableUrl" @click="closeMenu(false)">
        <span>Windows 便携版</span>
        <small>.zip</small>
      </a>

      <div class="dropdown-divider" />

      <button type="button" class="dropdown-item" @click="jumpToInstallMode('nas')">
        <span>NAS 单容器 Compose</span>
        <small>embedded</small>
      </button>
      <button type="button" class="dropdown-item" @click="jumpToInstallMode('docker')">
        <span>Linux Docker 命令</span>
        <small>Debian / Ubuntu</small>
      </button>
      <button type="button" class="dropdown-item" @click="jumpToInstallMode('native')">
        <span>Linux Native 命令</span>
        <small>systemd</small>
      </button>

      <div class="dropdown-divider" />

      <a
        class="dropdown-item"
        :href="windowsUrls.checksumsUrl"
        target="_blank"
        rel="noopener noreferrer"
        @click="closeMenu(false)"
      >
        <span>Windows SHA-256 校验文件</span>
        <small>.txt</small>
      </a>
    </div>
  </div>
</template>
