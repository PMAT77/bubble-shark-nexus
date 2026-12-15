import tailwindcss from '@tailwindcss/vite'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const faviconURL = `${baseURL.endsWith('/') ? baseURL : `${baseURL}/`}favicon.png`

export default defineNuxtConfig({
  compatibilityDate: '2026-10-05',
  devtools: { enabled: false },
  modules: ['@nuxt/content'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  content: { experimental: { sqliteConnector: 'native' } },
  runtimeConfig: { public: { siteUrl: '' } },
  app: {
    head: {
      htmlAttrs: {
        lang: 'zh-CN',
        'data-type': 'software',
        'data-radius': 'soft',
        'data-buttons': 'solid',
        'data-motion': 'on'
      },
      meta: [
        { name: 'theme-color', content: '#13110f' },
        { name: 'page-type', content: 'software' },
        { name: 'site-kind', content: 'software' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: faviconURL },
        { rel: 'preconnect', href: 'https://cdn.jsdelivr.net', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://cdn.jsdelivr.net/npm/@chinese-fonts/dyh@3.0.0/dist/SmileySans-Oblique/result.css'
        }
      ]
    }
  },
  nitro: {
    prerender: {
      routes: ['/', '/install', '/faq', '/changelog', '/robots.txt', '/sitemap.xml'],
      failOnError: true
    }
  },
  typescript: { strict: true }
})
