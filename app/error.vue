<script setup lang="ts">
import type { NuxtError } from '#app'
import { ArrowRight, Compass } from '@lucide/vue'

const props = defineProps<{ error: NuxtError }>()
useSeoMeta({ title: `${props.error.statusCode} · BubbleShark Nexus`, robots: 'noindex' })
</script>

<template>
  <main class="container error-page">
    <p class="eyebrow">
      <Compass :size="14" style="display:inline;vertical-align:-2px;margin-right:6px" aria-hidden="true" />
      BUBBLESHARK NEXUS / {{ error.statusCode }}
    </p>
    <h1>{{ error.statusCode === 404 ? '这片海域还没有航标。' : '页面暂时无法加载。' }}</h1>
    <p>{{ error.statusCode === 404 ? '你访问的页面可能已迁移或尚未上线。可以回到首页，或直接前往安装中心与 FAQ。' : '请刷新页面后重试，或回到首页重新导航。' }}</p>
    <div class="error-actions">
      <button type="button" class="button button-primary" @click="clearError({ redirect: '/' })">
        返回首页
        <ArrowRight :size="17" aria-hidden="true" />
      </button>
      <NuxtLink to="/install" class="button button-secondary" @click="clearError()">前往安装中心</NuxtLink>
    </div>
  </main>
</template>
