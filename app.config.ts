export default defineAppConfig({
  ui: {
    colors: {
      primary: 'teal',
      neutral: 'zinc'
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
      slots: {
        base: 'rounded-lg disabled:opacity-40 aria-disabled:opacity-40'
      },
      variants: {
        size: {
          xs: { base: 'rounded-md text-sm' }
        }
      },
      compoundVariants: [
        {
          color: 'primary',
          variant: 'solid',
          class: 'hover:bg-(--ui-primary-hover) active:bg-(--ui-primary-hover)'
        },
        {
          color: 'neutral',
          variant: 'soft',
          class: 'bg-default hover:bg-accented active:bg-accented disabled:bg-default aria-disabled:bg-default'
        },
        {
          color: 'neutral',
          variant: 'ghost',
          class: 'hover:bg-accented active:bg-accented'
        }
      ]
    },
    badge: {
      variants: {
        size: {
          md: { base: 'rounded-full px-2.5 text-sm' }
        }
      }
    },
    input: {
      slots: {
        base: 'rounded-lg disabled:opacity-40'
      },
      variants: {
        variant: {
          outline: 'bg-elevated'
        }
      }
    },
    selectMenu: {
      slots: {
        base: 'rounded-lg disabled:opacity-40',
        content: 'rounded-lg bg-elevated',
        item: 'data-disabled:opacity-40 data-highlighted:not-data-disabled:before:bg-accented'
      },
      variants: {
        variant: {
          outline: 'bg-elevated hover:bg-accented disabled:bg-elevated'
        }
      }
    },
    pageCard: {
      slots: {
        root: 'rounded-xl',
        container: 'p-5 sm:p-5'
      },
      variants: {
        variant: {
          soft: { root: 'bg-elevated ring ring-inset ring-accented', description: 'text-muted' }
        }
      }
    },
    pageHero: {
      slots: {
        title: 'font-semibold'
      }
    },
    header: {
      slots: {
        // The veil runs out softly below the header, so no edge cuts through the backdrop
        root: 'border-b-0 bg-transparent backdrop-blur-none before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-[calc(100%+1.5rem)] before:bg-default/70 before:backdrop-blur-md before:mask-b-from-60%',
        title: 'font-semibold'
      }
    },
    navigationMenu: {
      compoundVariants: [
        {
          disabled: false,
          active: false,
          variant: 'pill',
          class: { link: 'hover:before:bg-accented' }
        }
      ]
    },
    toast: {
      slots: {
        root: 'rounded-lg bg-elevated'
      }
    }
  }
})
