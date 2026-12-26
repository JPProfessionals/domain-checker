export default defineAppConfig({
  ui: {
    colors: {
      primary: 'emerald',
      neutral: 'neutral'
    },
    // Static hosting has no icon API, so the UI may only use bundled sets. The Nuxt UI
    // defaults (Lucide) are not installed and stayed blank after client-side rendering.
    icons: {
      check: 'i-heroicons-check',
      chevronDown: 'i-heroicons-chevron-down',
      close: 'i-heroicons-x-mark',
      dark: 'i-heroicons-moon',
      external: 'i-heroicons-arrow-up-right',
      light: 'i-heroicons-sun',
      loading: 'i-heroicons-arrow-path',
      menu: 'i-heroicons-bars-3'
    },
    button: {
      compoundVariants: [
        {
          // The default hover (75% opacity) drops white text below 4.5:1 in light mode.
          color: 'primary',
          variant: 'solid',
          class: 'hover:bg-(--ui-color-primary-800) active:bg-(--ui-color-primary-800) dark:hover:bg-primary/75 dark:active:bg-primary/75'
        }
      ]
    }
  }
})
