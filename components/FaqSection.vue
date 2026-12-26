<script setup lang="ts">
const { t } = useI18n()

const ids = ['how', 'reliable', 'privacy', 'cost', 'openSource'] as const
const items = computed(() => ids.map(id => ({
  value: id,
  label: t(`faq.items.${id}.question`),
  content: t(`faq.items.${id}.answer`),
})))

useSchemaOrg([
  defineWebPage({ '@type': 'FAQPage' }),
  ...ids.map(id => defineQuestion({
    name: () => t(`faq.items.${id}.question`),
    acceptedAnswer: () => t(`faq.items.${id}.answer`),
  })),
])
</script>

<template>
  <section
    aria-labelledby="faq-heading"
    class="grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-[1fr_2fr]"
  >
    <h2
      id="faq-heading"
      class="text-2xl font-semibold tracking-tight text-highlighted"
    >
      {{ $t('faq.title') }}
    </h2>
    <!-- Single mode: opening one closes the others. Hidden answers stay in the HTML for crawlers. -->
    <UAccordion
      :items="items"
      type="single"
      default-value="how"
      :unmount-on-hide="false"
      class="border-y border-default"
      :ui="{
        trigger: 'py-5 gap-4 text-base font-semibold text-highlighted cursor-pointer',
        body: 'max-w-prose pb-5 text-base text-muted',
      }"
    />
  </section>
</template>
