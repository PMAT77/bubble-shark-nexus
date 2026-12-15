<script setup lang="ts">
import { ArrowRight, Compass } from '@lucide/vue'

const props = defineProps<{ error: { statusCode?: number } }>()
useSeoMeta({ title: `${props.error.statusCode ?? 404} · BubbleSharkPanel`, robots: 'noindex' })
</script>

<template>
  <main class="wrap error-page">
    <p class="eyebrow">
      <Compass :size="14" style="display:inline;vertical-align:-2px;margin-right:6px" aria-hidden="true" />
      BUBBLESHARKPANEL / {{ error.statusCode ?? 404 }}
    </p>
    <h1>{{ error.statusCode === 404 ? '这个页面不存在。' : '页面暂时无法加载。' }}</h1>
    <p>{{ error.statusCode === 404 ? '你访问的地址可能已迁移或尚未上线。可以回到首页，或直接前往安装中心与 FAQ。' : '请刷新页面后重试，或回到首页重新导航。' }}</p>
    <div class="error-actions">
      <button type="button" class="btn-primary" @click="clearError({ redirect: '/' })">
        返回首页
        <ArrowRight :size="17" aria-hidden="true" />
      </button>
      <NuxtLink to="/install" class="btn-secondary" @click="clearError()">前往安装中心</NuxtLink>
    </div>
  </main>
</template>
