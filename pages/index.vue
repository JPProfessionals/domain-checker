<script setup lang="ts">
// 1. Imports
import { ref, reactive, computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'
import type { DomainResult, TldType } from '../types/domain'
import tldData from '../data/tlds.json'
import {
  buildAllowedTldSet,
  createDomainSearchSchema,
  filterAllowedTlds,
  isSafeDomainName,
  MAX_TLDS_PER_CHECK,
  parseDomainInput,
} from '../utils/domainValidation'

// 2. Reactive States and Refs
const defaultTlds = ['.com', '.net', '.org', '.de']
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const {
  loading,
  error,
  domainsResults,
  total,
  retrying,
  checkDomains: searchDomains,
  retryDomain,
} = useDomainChecker()

const searchTerm = ref('')
const selectMenuOpen = ref(false)
const isCoarsePointer = ref(false)
const domainInput = useTemplateRef('domainInput')
const tldSelect = useTemplateRef('tldSelect')
const resultsSection = useTemplateRef('resultsSection')

// TLD Type filter state
const tldTypeFilter = ref<'all' | TldType>('all')
const tldTypeFilters = computed(() => [
  { value: 'all' as const, label: t('tldFilter.all') },
  { value: 'GENERIC' as const, label: t('tldFilter.generic') },
  { value: 'COUNTRY_CODE' as const, label: t('tldFilter.country') },
])

const formState = reactive({
  search: '',
  selectedTLDs: [...defaultTlds],
})

// Directly use static TLD data
const fetchedTLDs = ref(tldData.tlds.map(tld => tld.name.startsWith('.') ? tld.name : `.${tld.name}`))
const allowedTlds = buildAllowedTldSet(fetchedTLDs.value)

// Get TLD type from static data
const getTldType = (tldName: string): TldType | null => {
  const tld = tldData.tlds.find(entry => entry.name === tldName || `.${entry.name}` === tldName)
  return (tld?.type as TldType) ?? null
}

// Computed: TLDs sorted with selected first, then filtered by type
const sortedTlds = computed(() => {
  return [...fetchedTLDs.value].sort((a, b) => {
    const aSelected = formState.selectedTLDs.includes(a)
    const bSelected = formState.selectedTLDs.includes(b)
    if (aSelected && !bSelected) return -1
    if (!aSelected && bSelected) return 1
    return a.localeCompare(b)
  })
})

// Filtered TLDs based on type filter
const filteredTlds = computed(() => {
  if (tldTypeFilter.value === 'all') {
    return sortedTlds.value
  }
  return sortedTlds.value.filter(tld => getTldType(tld) === tldTypeFilter.value)
})

// What the list currently shows: type filter plus the menu's own text search
const visibleTlds = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  return term ? filteredTlds.value.filter(tld => tld.includes(term)) : filteredTlds.value
})
const exceedsSelectAllLimit = computed(() => visibleTlds.value.length > MAX_TLDS_PER_CHECK)

const tldSummary = computed(() => {
  const selected = formState.selectedTLDs
  if (selected.length === 0) return t('search.form.selectMenuSelectedLabelEmpty')
  if (selected.length > MAX_TLDS_PER_CHECK) return `${selected.length} / ${MAX_TLDS_PER_CHECK} TLDs`
  if (selected.length <= 4) return selected.join(', ')
  return `${selected.length} ${t('search.form.selectMenuSelectedLabel')}`
})

const tldError = computed(() => {
  const count = formState.selectedTLDs.length
  if (count === 0) return t('notifications.noTldsSelected')
  if (count > MAX_TLDS_PER_CHECK) {
    return t('notifications.tooManyTlds', { count, max: MAX_TLDS_PER_CHECK })
  }
  return undefined
})

const hasResults = computed(() => loading.value || domainsResults.value.domains.length > 0)

const statusMessage = computed(() => {
  if (!total.value) return ''
  const results = domainsResults.value.domains
  if (loading.value) {
    return t('search.progress', { checked: results.length, total: total.value })
  }
  const failed = results.filter(result => result.error).length
  const available = results.filter(result => result.available).length
  return t('search.done', {
    total: results.length,
    available,
    failed,
    taken: results.length - available - failed,
  })
})

// 3. Validation Schema
const schema = computed(() => createDomainSearchSchema(t, allowedTlds))

// 4. Lifecycle Hooks
onMounted(() => {
  isCoarsePointer.value = window.matchMedia('(pointer: coarse)').matches

  // On prerendered pages Nuxt hydrates without the query and restores it afterwards,
  // so route.query is still empty here.
  onNuxtReady(applyDeepLink)
})

// 5. Methods
defineShortcuts({
  ctrl_i: () => {
    selectMenuOpen.value = !selectMenuOpen.value
  },
})

/** Writes the normalized input back to the form and returns the ASCII label for the lookup. */
function applySearchInput(raw: string): string | null {
  const parsed = parseDomainInput(raw, allowedTlds)
  if (!parsed.ok) return null

  formState.search = parsed.displayLabel
  if (parsed.tld && !formState.selectedTLDs.includes(parsed.tld)) {
    formState.selectedTLDs = [parsed.tld, ...formState.selectedTLDs]
  }
  return parsed.label
}

/** Prefills the form from ?search=&tlds= and searches if both are valid. */
function applyDeepLink() {
  const { search, tlds } = router.currentRoute.value.query
  const queryTlds = [tlds ?? []].flat().flatMap(value => value?.toLowerCase().split(',') ?? [])
  const sanitized = filterAllowedTlds(queryTlds, allowedTlds)
  if (sanitized.length > 0) {
    formState.selectedTLDs = sanitized
  }

  const label = typeof search === 'string' ? applySearchInput(search) : null
  if (label && !tldError.value) {
    void searchDomains(label, [...formState.selectedTLDs], formState.search)
  }
}

// Select/Deselect all visible TLDs. Above the limit the button says "first 50" and does just that.
function selectAllTlds() {
  formState.selectedTLDs = exceedsSelectAllLimit.value
    ? visibleTlds.value.slice(0, MAX_TLDS_PER_CHECK)
    : filterAllowedTlds([...formState.selectedTLDs, ...visibleTlds.value], allowedTlds)
}

function deselectAllTlds() {
  const visibleSet = new Set(visibleTlds.value)
  formState.selectedTLDs = formState.selectedTLDs.filter(tld => !visibleSet.has(tld))
}

function restoreDefaultTlds() {
  formState.selectedTLDs = [...defaultTlds]
}

function clearSearch() {
  formState.search = ''
  domainInput.value?.inputRef?.focus()
}

function onSubmit() {
  const label = applySearchInput(formState.search)
  if (!label) return

  // The message is shown at the TLD field
  if (tldError.value) {
    tldSelect.value?.triggerRef?.focus()
    return
  }

  // Close the on-screen keyboard, it would cover the results
  if (isCoarsePointer.value) domainInput.value?.inputRef?.blur()

  const tlds = [...formState.selectedTLDs]
  // Shareable URL. Query params are only read on mount, so this does not search again.
  void router.replace({
    query: {
      ...route.query,
      search: formState.search,
      tlds: tlds.map(tld => tld.slice(1)).join(','),
    },
  })

  void searchDomains(label, tlds, formState.search)

  // Once for the heading, and again when the page is long enough to reach the first cards
  void scrollToResults()
  watch(() => domainsResults.value.domains.length, scrollToResults, { once: true })
}

async function scrollToResults() {
  await nextTick()
  const section = resultsSection.value
  if (!section) return

  const { top } = section.getBoundingClientRect()
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight
  if (top >= 0 && top < viewportHeight * 0.6) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
}

function whoisUrl(domain: string): string | undefined {
  return isSafeDomainName(domain) ? `https://who.is/whois/${encodeURIComponent(domain)}` : undefined
}

function displayName(result: DomainResult): string {
  return result.displayDomain ?? result.domain
}

/** Name and TLD, only to color them separately. */
function nameParts(result: DomainResult): [name: string, tld: string] {
  const name = displayName(result)
  const dot = name.indexOf('.')
  return dot < 0 ? [name, ''] : [name.slice(0, dot), name.slice(dot)]
}

function cardUi(result: DomainResult) {
  const tag = result.error
    ? 'bg-failed-tint text-failed'
    // On the tinted card the tag needs the plain card plane to stand out
    : result.available ? 'bg-elevated text-free' : 'bg-taken-tint text-taken'
  return {
    root: result.available && !result.error ? 'bg-free-tint' : '',
    container: 'min-w-0',
    wrapper: 'min-w-0',
    body: 'w-full min-w-0',
    title: 'font-mono text-xl xl:text-2xl',
    description: `mt-3 inline-flex max-w-full items-start gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${tag}`,
    footer: 'w-full flex flex-wrap gap-2 pt-5',
  }
}

async function copyDomain(name: string) {
  try {
    await navigator.clipboard.writeText(name)
    toast.add({
      title: t('result.copied', { domain: name }),
      icon: 'i-heroicons-check-circle',
      color: 'success',
    })
  } catch {
    // Clipboard API is missing (insecure context) or permission was denied
    toast.add({
      title: t('result.copyFailed'),
      icon: 'i-heroicons-exclamation-triangle',
      color: 'error',
    })
  }
}

async function onRetry(domain: string) {
  await retryDomain(domain)
  await nextTick()
  // The retry button is gone or was disabled: keep keyboard focus on the card
  if (document.activeElement === document.body) {
    document.getElementById(`result-${domain}`)?.focus({ preventScroll: true })
  }
}
</script>

<template>
  <div class="flex flex-col pb-16">
    <UPageHero
      :title="$t('header.title')"
      :description="$t('header.subTitle')"
      :ui="{
        container: 'py-8 pb-16 sm:py-16 lg:py-24 lg:pb-16',
        title: 'hero-rise text-3xl sm:text-6xl',
        description: 'hero-rise [animation-delay:80ms] mt-3 sm:mt-5 text-base sm:text-xl',
        body: 'hero-rise [animation-delay:160ms] mt-8 sm:mt-12 mx-auto w-full max-w-4xl text-left',
      }"
    >
      <template #top>
        <HeroBackdrop :active="loading" />
      </template>
      <template #body>
        <UForm
          id="check"
          :state="formState"
          :schema="schema"
          :loading-auto="false"
          @submit="onSubmit"
        >
          <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_17rem] gap-3">
            <UFormField
              :label="$t('search.form.inputLabel')"
              name="search"
              class="min-w-0"
            >
              <UInput
                ref="domainInput"
                v-model="formState.search"
                name="search"
                type="text"
                inputmode="url"
                enterkeyhint="search"
                autocomplete="off"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                icon="i-heroicons-globe-alt"
                :loading="loading"
                variant="outline"
                size="xl"
                class="w-full"
                :ui="{
                  base: 'min-h-16 ps-12 pe-27 font-mono text-base sm:text-xl',
                  leading: 'ps-4',
                  trailing: 'pe-2 gap-1',
                }"
                :placeholder="$t('search.form.inputPlaceholder')"
              >
                <template #trailing>
                  <UButton
                    v-show="formState.search"
                    color="neutral"
                    variant="ghost"
                    icon="i-heroicons-x-mark-20-solid"
                    class="size-11 rounded-md justify-center"
                    :aria-label="$t('search.form.clearButtonAriaLabel')"
                    @click="clearSearch"
                  />
                  <UButton
                    icon="i-heroicons-magnifying-glass-solid"
                    type="submit"
                    class="size-12 rounded-md justify-center"
                    :aria-label="$t('search.form.submitButtonAriaLabel')"
                  />
                </template>
              </UInput>
            </UFormField>
            <UFormField
              :label="$t('search.form.selectMenuLabel')"
              name="tlds"
              class="min-w-0"
              :error="tldError"
            >
              <USelectMenu
                ref="tldSelect"
                v-model="formState.selectedTLDs"
                v-model:open="selectMenuOpen"
                v-model:search-term="searchTerm"
                multiple
                size="xl"
                :highlight="selectMenuOpen"
                :search-input="{
                  placeholder: $t('search.form.selectMenuSearchablePlaceholder'),
                  // Do not cover the list with the on-screen keyboard right away
                  autofocus: !isCoarsePointer,
                  ui: { base: 'pointer-coarse:min-h-11 font-mono text-base md:text-base' },
                }"
                :items="filteredTlds"
                :virtualize="{ estimateSize: isCoarsePointer ? 44 : 40, overscan: 15 }"
                :content="{ side: 'bottom', align: 'end', sideOffset: 8 }"
                :ui="{
                  content: 'min-w-[min(20rem,calc(100vw-2rem))] max-h-[min(450px,var(--reka-combobox-content-available-height))]',
                  viewport: 'max-h-[300px]',
                  item: 'font-mono pointer-coarse:min-h-11 pointer-coarse:items-center',
                  input: 'shrink-0',
                }"
                class="w-full min-h-16 px-4 font-mono"
                :aria-label="`${$t('search.form.selectMenuLabel')}: ${tldSummary}`"
                @open="searchTerm = ''"
              >
                <template #default>
                  <span class="truncate" :class="tldError ? 'text-error' : ''">
                    {{ tldSummary }}
                  </span>
                </template>

                <template #content-top>
                  <div class="shrink-0 border-b border-default">
                    <!-- Filters: change what the list shows -->
                    <div
                      role="group"
                      :aria-label="$t('tldFilter.filterLabel')"
                      class="flex flex-wrap gap-1 p-2"
                    >
                      <UButton
                        v-for="filter in tldTypeFilters"
                        :key="filter.value"
                        size="xs"
                        color="neutral"
                        class="pointer-coarse:min-h-11 pointer-coarse:px-3"
                        :variant="tldTypeFilter === filter.value ? 'solid' : 'soft'"
                        :aria-pressed="tldTypeFilter === filter.value"
                        @click="tldTypeFilter = filter.value"
                      >
                        {{ filter.label }}
                      </UButton>
                    </div>
                    <!-- Actions: change the selection -->
                    <div
                      role="group"
                      :aria-label="$t('tldFilter.actionsLabel')"
                      class="flex flex-wrap gap-1 border-t border-default bg-muted p-2"
                    >
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-heroicons-check-circle"
                        :ui="{ leadingIcon: 'pointer-coarse:hidden' }"
                        class="pointer-coarse:min-h-11 pointer-coarse:px-1.5"
                        @click="selectAllTlds"
                      >
                        {{ exceedsSelectAllLimit
                          ? $t('tldFilter.selectFirst', { max: MAX_TLDS_PER_CHECK })
                          : $t('tldFilter.selectAll') }}
                      </UButton>
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-heroicons-x-circle"
                        :ui="{ leadingIcon: 'pointer-coarse:hidden' }"
                        class="pointer-coarse:min-h-11 pointer-coarse:px-1.5"
                        @click="deselectAllTlds"
                      >
                        {{ $t('tldFilter.deselectAll') }}
                      </UButton>
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-heroicons-arrow-path"
                        :ui="{ leadingIcon: 'pointer-coarse:hidden' }"
                        class="pointer-coarse:min-h-11 pointer-coarse:px-1.5"
                        @click="restoreDefaultTlds"
                      >
                        {{ $t('tldFilter.default') }}
                      </UButton>
                    </div>
                  </div>
                </template>
              </USelectMenu>
              <template v-if="tldError" #error>
                <span role="alert">{{ tldError }}</span>
              </template>
            </UFormField>
          </div>
        </UForm>

        <p class="mt-4 text-sm text-muted">
          {{ $t('search.dnsDisclaimer') }}
        </p>
      </template>
    </UPageHero>

    <UContainer class="w-full">
      <UPageCard
        v-if="error"
        role="alert"
        :title="$t('notifications.errorTitle')"
        :description="error"
        icon="i-heroicons-exclamation-circle"
        variant="soft"
        class="mb-8"
        :ui="{
          leadingIcon: 'text-error size-8',
        }"
      />

      <section
        ref="resultsSection"
        class="scroll-mt-20"
        :aria-labelledby="hasResults ? 'results-heading' : undefined"
      >
        <h2
          v-if="hasResults"
          id="results-heading"
          class="text-2xl font-semibold tracking-tight text-highlighted"
        >
          {{ $t('search.title') }}
        </h2>
        <!-- Always rendered: live regions must exist before their text changes -->
        <p role="status" class="text-sm text-muted" :class="{ 'mt-1': statusMessage }">
          {{ statusMessage }}
        </p>

        <TransitionGroup
          id="resultCards"
          name="list"
          tag="ul"
          class="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5"
        >
          <UPageCard
            v-for="result in domainsResults.domains"
            :id="`result-${result.domain}`"
            :key="result.domain"
            as="li"
            tabindex="-1"
            class="min-w-0"
            variant="soft"
            :ui="cardUi(result)"
          >
            <template #title>
              <h3
                class="wrap-anywhere"
                :class="result.available || result.error ? 'text-highlighted' : 'text-toned'"
              >
                {{ nameParts(result)[0] }}<span
                  class="inline-block max-w-full"
                  :class="result.error ? 'text-warning' : result.available ? 'text-primary' : 'text-muted'"
                >{{ nameParts(result)[1] }}</span>
              </h3>
            </template>
            <template #description>
              <UIcon
                :name="
                  result.error
                    ? 'i-heroicons-exclamation-triangle'
                    : result.available
                      ? 'i-heroicons-lock-open'
                      : 'i-heroicons-lock-closed'
                "
                class="mt-0.5 size-4 shrink-0"
              />
              <span class="min-w-0">
                {{
                  result.error
                    ? $t('result.domainError')
                    : result.available
                      ? $t('result.domainAvailable')
                      : $t('result.domainUsed')
                }}
              </span>
            </template>
            <template #footer>
              <UButton
                v-if="result.error"
                color="neutral"
                variant="soft"
                icon="i-heroicons-arrow-path"
                class="pointer-coarse:min-h-11"
                :loading="retrying.includes(result.domain)"
                :aria-label="`${$t('result.retry')}: ${displayName(result)}`"
                @click="onRetry(result.domain)"
              >
                {{ $t('result.retry') }}
              </UButton>
              <template v-else>
                <UButton
                  v-if="result.available"
                  color="neutral"
                  variant="soft"
                  icon="i-heroicons-clipboard-document"
                  class="bg-elevated pointer-coarse:min-h-11"
                  :aria-label="`${$t('result.copy')}: ${displayName(result)}`"
                  @click="copyDomain(displayName(result))"
                >
                  {{ $t('result.copy') }}
                </UButton>
                <UButton
                  v-if="whoisUrl(result.domain)"
                  :to="whoisUrl(result.domain)"
                  target="_blank"
                  rel="noopener noreferrer"
                  color="neutral"
                  variant="soft"
                  trailing-icon="i-heroicons-arrow-top-right-on-square"
                  class="pointer-coarse:min-h-11"
                  :class="{ 'bg-elevated': result.available }"
                  :aria-label="`${$t('result.whois')}: ${displayName(result)} (${$t('result.opensInNewTab')})`"
                >
                  {{ $t('result.whois') }}
                </UButton>
              </template>
            </template>
          </UPageCard>
        </TransitionGroup>
      </section>

      <FaqSection class="mt-16" />
    </UContainer>
  </div>
</template>

<style scoped>
/* Transition Group Animations for Domain Cards */
.list-enter-active,
.list-leave-active,
.list-move {
  transition: all 0.4s cubic-bezier(0.55, 0, 0.1, 1);
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(15px);
}
.list-leave-active {
  position: absolute;
}
@media (prefers-reduced-motion: reduce) {
  .list-enter-active,
  .list-leave-active,
  .list-move {
    transition: none;
  }
}
</style>
