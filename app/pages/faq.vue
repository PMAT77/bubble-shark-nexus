<script setup lang="ts">
import { ArrowUpRight, Check, Copy, Search } from '@lucide/vue'

const panel = usePanel()
const route = useRoute()
const activeHash = ref('')
const copiedSlug = ref('')
const expandAll = ref(false)
const query = ref('')
const category = ref('全部')

usePageSeo(
  'BubbleSharkPanel 常见问题与故障排查',
  '按分类、错误码与关键词检索 BubbleSharkPanel Docker、NAS 单容器、Native 安装、首次登录、端口放行、内存 OOM、存档迁移与更新回滚的解决方法。'
)

const { data: items, error } = await useAsyncData('faq', () => queryCollection('faq').order('order', 'ASC').all())

onMounted(() => { activeHash.value = route.hash })
watch(() => route.hash, (hash) => { activeHash.value = hash })

const quickTags = ['NAS', 'Waiting', '密码', '洞穴', '内存', '迁移', 'Mod', '回滚']

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const item of items.value ?? []) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
  }
  return [
    { name: '全部', count: (items.value ?? []).length },
    ...[...counts.entries()].map(([name, count]) => ({ name, count }))
  ]
})

function bodyText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(bodyText).join(' ')
  if (value && typeof value === 'object') return Object.values(value).map(bodyText).join(' ')
  return ''
}

const filtered = computed(() => {
  const terms = query.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  return (items.value ?? []).filter((item) => {
    const text = `${item.title} ${item.keywords.join(' ')} ${(item.errorCodes ?? []).join(' ')} ${bodyText(item.body)}`.toLocaleLowerCase()
    return (category.value === '全部' || category.value === item.category) && terms.every(term => text.includes(term))
  })
})

function isDefaultOpen(slug: string) {
  return expandAll.value || activeHash.value === `#${slug}`
}

function toggleQuickTag(tag: string) {
  query.value = query.value.trim().toLocaleLowerCase() === tag.toLocaleLowerCase() ? '' : tag
}

async function copyAnchorLink(slug: string) {
  if (!import.meta.client) return
  const targetUrl = `${window.location.origin}${window.location.pathname}#${slug}`
  try {
    await navigator.clipboard.writeText(targetUrl)
    copiedSlug.value = slug
    setTimeout(() => {
      if (copiedSlug.value === slug) copiedSlug.value = ''
    }, 2000)
  } catch {
    copiedSlug.value = ''
  }
}
</script>

<template>
  <div class="container">
    <header class="page-heading">
      <p class="eyebrow">问题有答案 / FIELD NOTES</p>
      <h1>让问题停在这里。</h1>
      <p>搜索症状、错误码或部署方式（Docker / NAS / Native），每条答案均源自 {{ panel.version }} 官方文档并附带原文溯源。</p>
    </header>

    <div class="faq-layout">
      <aside class="faq-sidebar">
        <p class="eyebrow">按主题查找</p>
        <div class="category-list" aria-label="FAQ 分类">
          <button
            v-for="item in categories"
            :key="item.name"
            type="button"
            :aria-pressed="category === item.name"
            :class="{ active: category === item.name }"
            @click="category = item.name"
          >
            {{ item.name }}
            <span class="tabular-nums">{{ item.count }}</span>
          </button>
        </div>
        <p class="source-note">
          内容依据 Panel {{ panel.version }}。<br />每条答案附带原文链接。
        </p>
      </aside>

      <section class="faq-main" aria-label="常见问题">
        <label class="search-field">
          <Search :size="19" aria-hidden="true" />
          <span class="sr-only">搜索常见问题</span>
          <input v-model="query" type="search" placeholder="试试 NAS、Waiting、密码、OOM、洞穴、Mod…" />
        </label>

        <div class="quick-chips" aria-label="高频关键词快捷筛选">
          <button
            v-for="tag in quickTags"
            :key="tag"
            type="button"
            :class="['quick-chip', { active: query.trim().toLocaleLowerCase() === tag.toLocaleLowerCase() }]"
            @click="toggleQuickTag(tag)"
          >
            {{ tag }}
          </button>
        </div>

        <div class="faq-toolbar">
          <p class="result-count" role="status">{{ filtered.length }} 个相关问题</p>
          <button
            v-if="filtered.length > 0"
            type="button"
            class="text-link"
            style="border:0;background:transparent;padding:0"
            @click="expandAll = !expandAll"
          >
            {{ expandAll ? '全部收起' : '展开全部结果' }}
          </button>
        </div>

        <p v-if="error" role="alert">FAQ 加载失败，请刷新重试或打开 GitHub 部署文档。</p>

        <div v-else-if="!filtered.length" class="empty-state">
          <h2>暂时没有找到相关答案。</h2>
          <p>换一个关键词，或重置筛选查看全部 {{ items?.length ?? 0 }} 条问题。</p>
          <button type="button" class="button button-secondary" @click="query = ''; category = '全部'">
            查看全部问题
          </button>
        </div>

        <details
          v-for="item in filtered"
          :id="item.slug"
          :key="item.id"
          class="faq-item"
          :open="isDefaultOpen(item.slug)"
        >
          <summary>
            <span class="faq-category">{{ item.category }}</span>
            <span>{{ item.title }}</span>
            <span class="faq-toggle" aria-hidden="true">+</span>
          </summary>
          <div class="faq-answer">
            <ContentRenderer :value="item" class="prose" />
            <div class="faq-sources">
              <a :href="`#${item.slug}`" aria-label="定位到这个问题"># 问题链接</a>
              <button type="button" @click="copyAnchorLink(item.slug)">
                <Check v-if="copiedSlug === item.slug" :size="13" aria-hidden="true" />
                <Copy v-else :size="13" aria-hidden="true" />
                {{ copiedSlug === item.slug ? '链接已复制' : '复制问题链接' }}
              </button>
              <a
                v-for="doc in item.relatedDocs"
                :key="doc"
                :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/${doc}`"
                target="_blank"
                rel="noopener noreferrer"
              >
                查看原文（{{ doc.split('/').at(-1) }}）
                <ArrowUpRight :size="14" aria-hidden="true" />
              </a>
            </div>
          </div>
        </details>
      </section>
    </div>

    <NexusSupportChannels />
  </div>
</template>
