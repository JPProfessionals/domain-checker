// https://nuxt.com/docs/api/configuration/nuxt-config

function stripUnheadSsrReplace(plugins: unknown): void {
  if (!Array.isArray(plugins)) return
  const list = plugins as { name?: string }[]
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i] as { name?: string } | unknown[]
    if (Array.isArray(item)) {
      stripUnheadSsrReplace(item)
      continue
    }
    if (item && typeof item === 'object' && item.name === 'unhead:ssr-static-replace') {
      list.splice(i, 1)
    }
  }
}

const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://domain.jpprofessionals.de'

export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/icon',
    'nuxt-security',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/eslint',
    '@vercel/analytics',
    '@vercel/speed-insights',
  ],

  css: ['~/assets/css/main.css'],

  ui: {
    // Geist is self-hosted via @fontsource-variable (main.css): no @nuxt/fonts, no font providers.
    fonts: false,
  },

  site: {
    url: siteUrl,
    name: "JPP's Domain Checker",
    description:
      'This is a streamlined open-source domain checker designed to quickly ascertain whether a domain is available or already in use, all without the annoyance of ads!',
  },

  ogImage: { enabled: false },

  seo: {
    // Searches (?search=) are not pages of their own: the canonical never carries a query.
    canonicalQueryWhitelist: [],
  },

  icon: {
    serverBundle: 'remote',
    clientBundle: {
      scan: true,
      // Not visible to the scanner: locale switcher flags (dynamic) and ui.icons (app.config.ts)
      icons: [
        'circle-flags:de',
        'circle-flags:en',
        'heroicons:arrow-path',
        'heroicons:arrow-up-right',
        'heroicons:bars-3',
        'heroicons:check',
        'heroicons:chevron-down',
        'heroicons:moon',
        'heroicons:sun',
        'heroicons:x-mark',
      ],
    },
  },

  devtools: {
    enabled: process.env.NODE_ENV === 'development',
  },

  unhead: {
    vite: {
      // @unhead/bundler 3.4.3 needs devframe's ctx.scope(), which the @vitejs/devtools 0.1.x
      // pulled in by @nuxt/devtools 4.0.0-alpha.4 lacks, so `nuxt dev` crashed (DTK0014).
      devtools: false,
    },
  },

  i18n: {
    // Makes the hreflang links absolute
    baseUrl: siteUrl,
    vueI18n: './i18n.config.ts', // relative to restructureDir (i18n/)
    bundle: {},
    locales: [
      {
        code: 'en',
        // Drives <html lang>: without it site-config falls back to the default locale on /de.
        language: 'en',
        name: 'English',
      },
      {
        code: 'de',
        language: 'de',
        name: 'Deutsch',
      },
    ],
    defaultLocale: 'en',
    // URL-only locale (prefix_except_default). DACH auto-redirect "/" → "/de" lives in
    // middleware.ts (Vercel edge); manual switch sets the `dc_locale` cookie.
    detectBrowserLanguage: false,
  },

  // Static client-side app: no private API secrets.
  // Domain checks run in the browser against Cloudflare DoH (1.1.1.1).
  security: {
    // No server API routes — rate limiting would be a no-op on static hosting.
    rateLimiter: false,
    headers: {
      // COEP breaks some third-party scripts/assets; keep disabled for this static site.
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        'default-src': ["'self'"],
        'base-uri': ["'self'"],
        'font-src': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
        'img-src': ["'self'", 'data:', 'https:'],
        'object-src': ["'none'"],
        'script-src-attr': ["'none'"],
        // Nuxt/UI inject inline styles; keep unsafe-inline for styles.
        'style-src': ["'self'", "'unsafe-inline'", 'https:'],
        // Nuxt hydration needs inline scripts on static builds.
        'script-src': ["'self'", "'unsafe-inline'", 'https:'],
        'connect-src': [
          "'self'",
          'https://1.1.1.1',
          'https://cloudflare-dns.com',
          'https://vitals.vercel-analytics.com',
          'https://va.vercel-scripts.com',
          'https://api.iconify.design',
          'https://api.simplesvg.com',
          'https://api.unisvg.com',
        ],
        'upgrade-insecure-requests': true,
      },
      xFrameOptions: 'DENY',
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin',
      permissionsPolicy: {
        camera: [],
        microphone: [],
        geolocation: [],
      },
    },
  },

  nitro: {
    preset: 'cloudflare-pages-static',
    prerender: {
      // Emit de/index.html so Vercel (and CF Pages) serve the prerendered
      // locale page at /de instead of falling through to SPA 200.html.
      // autoSubfolderIndex:false wrote de.html, which Vercel did not map to /de.
      autoSubfolderIndex: true,
      // Non-prerendered locale routes boot as SPA and hit @nuxt/ui 4.9's
      // Unhead v2-only hookOnce (crash on Nuxt 4.5 / Unhead v3).
      // robots.txt is only prerendered by `nuxt generate` on its own.
      routes: ['/', '/de', '/robots.txt'],
      crawlLinks: true,
    },
    minify: true,
    compressPublicAssets: true,
    experimental: {
      wasm: false,
    },
  },

  vite: {
    plugins: [
      {
        name: 'strip-unhead-ssr-static-replace',
        enforce: 'pre',
        configResolved(config) {
          stripUnheadSsrReplace(config.plugins)
        },
      },
    ],
    build: {
      minify: false,
      cssMinify: 'esbuild',
      rolldownOptions: {
        output: {
          minify: false,
        },
      },
    },
    esbuild: {
      drop: [],
    },
  },

  compatibilityDate: '2025-03-17',
})
