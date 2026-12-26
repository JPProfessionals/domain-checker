# Design System: JPP's Domain Checker

Character: calm, precise, Apple-like. A name typed into an address bar, answered at a glance.

## World

Address bar, DNS record, name plate: what people type, compare character by character and want to own.

## Logo

A dot and a check mark on a teal tile: the dot of a domain, answered. Source: `public/domain-checker-logo.svg`, always in its own colours (`#0F766E`, `#5EEAD4`, white). 24 px in the header next to the name, 64 px on the error page. Full-bleed without rounded corners for the Apple touch icon and the maskable icon.

## Typography

- Families: **Geist** (UI and headings) and **Geist Mono** (domain names and TLDs only, because they are compared character by character). Self-hosted through `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`, so the CSP stays `'self'`. Fallbacks: `ui-sans-serif, system-ui, sans-serif` and `ui-monospace, Consolas, monospace`.
- Scale: 14 / 16 / 20 / 28 px, hero 32 px on phones and 64 px from `sm`. The contrast lives between the hero and everything else (4x body).
- Weights: 400 text, 500 labels and controls, 600 headings and domain names. Headings are tracked tight (-0.035em).

## Color

The signature is the teal of the logo. It means "go" and "free": the search button, the focus ring, free results. The only decorative use is the hero backdrop.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--ui-primary` | `#0F766E` | `#2DD4BF` | signature |
| `--ui-text-inverted` on primary | `#FFFFFF` | `#04211E` | button label |
| `--ui-bg` | `#F5F5F7` | `#070D0D` | page |
| `--ui-bg-elevated` / card | `#FFFFFF` | `#121A1A` | cards, fields |
| `--ui-text` | `#1D1D1F` | `#F5F5F7` | text |
| `--ui-text-muted` | `#62626A` | `#A1A1AA` | secondary text |
| `--ui-error` (danger) | `#B42318` | `#FF8A80` | invalid input and failures of the app, never "taken" |
| `--ui-warning` | `#8A4B00` | `#FBBF24` | lookup failed |

Neutrals are cool and nearly pure, so the teal is the only hue at rest. In dark mode page and cards carry a trace of that teal.

## Radii

- 10 px: small controls (filter buttons, menu items)
- 14 px: fields, buttons, menus (10 px for buttons inside a field)
- 22 px: cards
- full: status tags

## Spacing

- Base 4 px; scale 4 / 8 / 12 / 20 / 32 / 64 / 96.
- Rhythm: 8-12 px inside a group, 64 px and more between hero and results.
- Separation language: **outlined planes**. Fields and cards have a 1 px outline. Fields use `--ui-border-accented` (`#8A8A92` light, `#6B7876` dark). Cards are one step quieter with `--border-card` (`#B9B9C0` light, `#465250` dark), the same in every result state. Running text such as the FAQ gets hairlines in `--ui-border` instead of cards. No card shadows. Shadows only on floating layers (menu, toast).

## States

- Hover: primary button mixes 88% token with black (light) or white (dark); neutral controls take `--ui-bg-accented`.
- Focus: 2 px outline in `--ui-primary`, 2 px offset.
- Disabled: 40% opacity.
- Motion: 150 ms for controls, 400 ms for result cards; none with `prefers-reduced-motion`.

## Backdrop and motion

`HeroBackdrop.vue` is the one atmospheric element: signals travelling through a network, seen from far away. One per page, behind header and hero only (on the error page behind the message); it runs out into the page colour, so the results stay calm.

- **Dots**: halftone grid, 14 px apart. Size and brightness follow slow waves (16 s cycle). Faded at the edges and down to 12% behind the text column.
- **Glow**: two soft radial gradients that drift and breathe over 18 and 23 s.
- **Strength**: tokens `--backdrop-dots` and `--backdrop-glow`. Atmospheric in dark, very faint in light. Text above it keeps AA at the brightest point.
- **Meaning**: while a search runs, the waves ease to three times the speed and settle again. Never a jump.
- **Entrance**: title, subtitle and form rise 12 px, 80 ms apart, once. They start partly visible and need no JavaScript.
- **Cost**: about 30 fps, device pixel ratio capped at 2, paused when off screen or in a hidden tab.
- **Reduced motion**: one still frame, no drift, no entrance.

Nothing else on the page moves on its own.

## Status and badges

Status is always tag text plus icon, never colour alone. On a free result the whole card carries the free tint and its tag sits on the plain card plane.

| Status | Light (text on tint) | Dark (text on tint) |
|---|---|---|
| Likely free | `#115E59` on `#E6F5F2`, 6.8:1 | `#5EEAD4` on `#0F2E2A`, 9.8:1 |
| Taken (neutral, recedes) | `#3F3F46` on `#E9E9EC`, 8.6:1 | `#D4D4D8` on `#212B2A`, 9.8:1 |
| Check failed | `#8A4B00` on `#FDF0D5`, 6.0:1 | `#FBBF24` on `#2B2111`, 9.5:1 |

## Voice

Plain and short. Sentence case, verbs on buttons. Results from DNS are always "likely", never certain.
