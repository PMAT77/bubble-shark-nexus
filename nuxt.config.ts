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
      htmlAttrs: { lang: 'zh-CN' },
      meta: [{ name: 'theme-color', content: '#f4f8fa' }],
      link: [{ rel: 'icon', type: 'image/png', href: faviconURL }],
      script: [
        {
          innerHTML: "try{var t=localStorage.getItem('bsp-nexus-theme');if(t==='dark'){document.documentElement.dataset.theme='dark';var m=document.querySelector('meta[name=\"theme-color\"]');if(m)m.setAttribute('content','#07131c')}}catch(e){}"
        }
      ]
    }
  },
  nitro: { prerender: { routes: ['/', '/install', '/faq', '/changelog', '/robots.txt', '/sitemap.xml'], failOnError: true } },
  typescript: { strict: true }
})
