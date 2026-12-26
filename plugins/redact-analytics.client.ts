/**
 * Searches are mirrored into the URL (?search=&tlds=) to make them shareable.
 * Strip the query before Vercel Analytics / Speed Insights send the URL, so searched
 * domains are never tracked, and drop the extra page view of a query-only change.
 */
type InsightsEvent = { type: string, url: string }
type QueueFn = (...params: unknown[]) => void
type InsightsWindow = Window & {
  va?: QueueFn
  vaq?: unknown[][]
  si?: QueueFn
  siq?: unknown[][]
}

const stripQuery = (url: string) => url.replace(/[?#].*$/, '')

export default defineNuxtPlugin({
  name: 'redact-analytics',
  enforce: 'pre',
  setup() {
    const w = window as unknown as InsightsWindow

    // Same queue stubs the Vercel packages create; they reuse existing ones.
    w.va ??= (...params) => { (w.vaq ??= []).push(params) }
    w.si ??= (...params) => { (w.siq ??= []).push(params) }

    let lastPageview = ''
    w.va('beforeSend', (event: InsightsEvent) => {
      const url = stripQuery(event.url)
      if (event.type === 'pageview') {
        if (url === lastPageview) return null
        lastPageview = url
      }
      return { ...event, url }
    })
    w.si('beforeSend', (event: InsightsEvent) => ({ ...event, url: stripQuery(event.url) }))
  },
})
