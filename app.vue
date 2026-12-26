<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { de, en } from '@nuxt/ui/locale'

const { t } = useI18n()
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

// Localizes the built-in labels of Nuxt UI (menu toggle, color mode, toasts, …)
const uiLocale = computed(() => (locale.value === 'de' ? de : en))

const links = computed<NavigationMenuItem[]>(() => [
  {
    label: t('global.imprint'),
    to: 'https://github.com/JPProfessionals/.github/blob/master/IMPRINT.md',
    target: '_blank',
  },
  {
    label: t('global.privacyPolicy'),
    to: 'https://github.com/JPProfessionals/domain-checker/blob/main/PRIVACY.md',
    target: '_blank',
  },
])

// The header has no room for the GitHub icon on phones, so it moves into the menu there.
const mobileLinks = computed<NavigationMenuItem[]>(() => [
  ...links.value,
  {
    label: 'GitHub',
    icon: 'i-simple-icons-github',
    to: 'https://github.com/jpprofessionals/domain-checker',
    target: '_blank',
  },
])

// Structured Data (JSON-LD) for SEO
useSchemaOrg([
  defineWebSite({
    name: "JPP's Domain Checker",
    description: t('global.seoDescription'),
    url: 'https://domain.jpprofessionals.de',
    inLanguage: locale.value,
  }),
  defineSoftwareApp({
    name: "JPP's Domain Checker",
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      price: '0',
      priceCurrency: 'EUR',
    },
    author: {
      name: 'JPProfessionals',
      url: 'https://jpprofessionals.de',
    },
  })
])

useHead({
  title: t('global.seoTitle'),
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    // --ui-bg from main.css
    { name: 'theme-color', content: '#f5f5f7', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#070d0d', media: '(prefers-color-scheme: dark)' },
    { name: 'author', content: 'JPProfessionals' },
    // Searches live in the URL: never send more than the origin as Referer
    { name: 'referrer', content: 'strict-origin' },
    { name: 'robots', content: 'index, follow' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: "JPP's Domain Checker" },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    { rel: 'manifest', href: '/site.webmanifest' },
  ],
  htmlAttrs: {
    lang: locale,
  },
})

useSeoMeta({
  description: t('global.seoDescription'),
})

// Remember a manual language choice so the edge middleware never auto-redirects again.
function rememberLocale(code: string) {
  document.cookie = `dc_locale=${code}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`
}

const availableLocales = computed(() => {
  return locales.value.filter((i) => i.code !== locale.value)
})
</script>

<template>
  <UApp :locale="uiLocale">
    <div class="min-h-dvh w-full flex flex-col">
      <UHeader
        title="Domain Checker"
        :ui="{
          title: 'pointer-coarse:min-h-11 pointer-coarse:items-center',
          right: 'gap-0 sm:gap-1.5',
          toggle: 'pointer-coarse:size-11 pointer-coarse:justify-center',
        }"
      >
        <template #title>
          <p class="text-sm md:text-base font-semibold tracking-tight flex items-center gap-1 whitespace-nowrap">
            Domain Checker
            <UBadge label="Open Source" color="neutral" variant="soft" class="hidden sm:inline-flex ml-1 tracking-normal" />
          </p>
        </template>

        <UNavigationMenu :items="links" />

        <template #right>
          <UButton
            v-for="localeLang in availableLocales"
            :key="localeLang.code"
            color="neutral"
            variant="ghost"
            :to="switchLocalePath(localeLang.code)"
            :locale="false"
            :aria-label="localeLang.name"
            class="shrink-0 pointer-coarse:min-h-11 pointer-coarse:min-w-11 justify-center"
            @click="rememberLocale(localeLang.code)"
          >
            <span class="hidden sm:inline">{{ localeLang.name }}</span>
            <template #trailing>
              <UIcon :name="'i-circle-flags-' + localeLang.code" />
            </template>
          </UButton>
          <UColorModeButton class="pointer-coarse:size-11 justify-center" />

          <UButton
            to="https://github.com/jpprofessionals/domain-checker"
            target="_blank"
            icon="i-simple-icons-github"
            aria-label="GitHub"
            color="neutral"
            variant="ghost"
            class="hidden sm:inline-flex pointer-coarse:size-11 justify-center"
          />
        </template>

        <template #body>
          <UNavigationMenu
            :items="mobileLinks"
            orientation="vertical"
            class="-mx-2.5"
            :ui="{ link: 'pointer-coarse:min-h-11' }"
          />
        </template>
      </UHeader>

      <UMain class="min-h-0 flex-1 flex flex-col">
        <NuxtPage class="flex-1 flex flex-col" />
      </UMain>
    </div>
  </UApp>
</template>
