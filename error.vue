<script setup lang="ts">
import type { NuxtError } from '#app'
import { de, en } from '@nuxt/ui/locale'

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
// Unknown URLs match no localized route, so the language comes from the path itself
const isGerman = /^\/de(?:\/|$)/.test(useRequestURL().pathname)
const language = isGerman ? 'de' : 'en'
const text = (key: string) => t(key, {}, { locale: language })

const kind = computed(() => props.error.status === 404 ? 'notFound' : 'generic')

useHead({
  title: () => `${text(`errorPage.${kind.value}.title`)} | JPP's Domain Checker`,
  htmlAttrs: { lang: language },
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'robots', content: 'noindex' },
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
    { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
  ],
})
</script>

<template>
  <UApp :locale="isGerman ? de : en">
    <main class="relative isolate flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center">
      <HeroBackdrop />
      <img src="/domain-checker-logo.svg" alt="" width="64" height="64">
      <p class="mt-8 font-mono text-xl text-muted">
        {{ error.status }}
      </p>
      <h1 class="mt-2 text-3xl sm:text-6xl font-semibold tracking-tight text-balance text-highlighted">
        {{ text(`errorPage.${kind}.title`) }}
      </h1>
      <p class="mt-5 max-w-prose text-base sm:text-xl text-muted">
        {{ text(`errorPage.${kind}.description`) }}
      </p>
      <!-- A full page load leaves the error state behind for good -->
      <UButton
        :to="isGerman ? '/de' : '/'"
        external
        size="xl"
        class="mt-8 min-h-12 px-5"
      >
        {{ text('errorPage.home') }}
      </UButton>
    </main>
  </UApp>
</template>
