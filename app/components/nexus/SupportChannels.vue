<script setup lang="ts">
import { ArrowUpRight, CodeXml, Heart, MessagesSquare, ShieldCheck } from '@lucide/vue'

const panel = usePanel()
const sponsorOpen = ref(false)
</script>

<template>
  <section class="support-section" aria-labelledby="support-title">
    <div class="support-top">
      <div>
        <p class="eyebrow">一起把服务器运行好</p>
        <h2 id="support-title">需要一点帮助？</h2>
      </div>
      <p class="heading-note">部署咨询进群交流，可复现问题走 Issue，安全漏洞走私密披露渠道。</p>
    </div>

    <div class="support-grid">
      <a class="support-card" :href="`${panel.repositoryUrl}#交流与反馈`" target="_blank" rel="noopener noreferrer">
        <MessagesSquare :size="21" aria-hidden="true" />
        <div>
          <strong>部署与使用交流</strong>
          <small>QQ 群 {{ panel.qqGroup }}</small>
        </div>
        <ArrowUpRight :size="16" aria-hidden="true" />
      </a>

      <a class="support-card" :href="`${panel.repositoryUrl}/issues/new/choose`" target="_blank" rel="noopener noreferrer">
        <CodeXml :size="21" aria-hidden="true" />
        <div>
          <strong>Bug 与功能建议</strong>
          <small>GitHub Issues 反馈</small>
        </div>
        <ArrowUpRight :size="16" aria-hidden="true" />
      </a>

      <a class="support-card" :href="`${panel.repositoryUrl}/security/policy`" target="_blank" rel="noopener noreferrer">
        <ShieldCheck :size="21" aria-hidden="true" />
        <div>
          <strong>安全漏洞披露</strong>
          <small>私下报告安全问题</small>
        </div>
        <ArrowUpRight :size="16" aria-hidden="true" />
      </a>
    </div>

    <div class="sponsor-strip">
      <div class="sponsor-strip-copy">
        <Heart :size="17" aria-hidden="true" />
        <span>
          <strong>Community 核心功能永久免费开源（MIT）</strong> — 如需服务器代搭建、存档迁移、私有化部署或定制开发，欢迎联系微信 <code>{{ panel.sponsor.wechatId }}</code>。
        </span>
      </div>
      <button type="button" class="button button-secondary" style="min-height:38px;padding:8px 16px;font-size:13px" @click="sponsorOpen = true">
        赞赏与人工服务
      </button>
    </div>

    <NexusSponsorModal :open="sponsorOpen" @close="sponsorOpen = false" />
  </section>
</template>
