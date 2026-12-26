<p align="center">
  <img src="./public/domain-checker-logo.svg" alt="" width="96" height="96">
</p>

# Domain Checker

Lightning-fast, real-time domain availability checker powered by **DNS-over-HTTPS (DoH)**. Built with Nuxt 4 and Nuxt UI.

[Live Demo](https://domain.jpprofessionals.de) · [GitHub](https://github.com/JPProfessionals/domain-checker)

![Domain Checker in dark mode with results for "example"](./docs/screenshot.png)

## Features

- Real-time availability checks via Cloudflare DoH (`1.1.1.1`), straight from the browser
- More than 500 TLDs in a picker with search, type filters, bulk actions, and virtual scrolling
- Results marked as likely available, taken, or check failed, with copy, WHOIS link, and retry
- Accepts names, full domains, URLs, and IDNs; every search gets a shareable link
- English & German (i18n)
- Responsive UI with light and dark mode and an animated hero backdrop that respects `prefers-reduced-motion`
- Self-hosted fonts, no external font requests
- Client-side input validation (Zod) and TLD allowlisting
- Security headers / CSP via `nuxt-security`
- Static build: production runs on Vercel, Cloudflare Pages works too
- Optional Docker image (nginx serving static assets)

## Usage

1. Type a name (`example`) or paste a domain or URL (`https://www.example.de/path`).
2. Pick the TLDs to check, up to 50 at once. `Ctrl+I` opens the picker. A supported TLD in the input is added for you.
3. Press Enter. Copy a likely available name, open its WHOIS page, or check again if a lookup failed.

## Privacy

See [PRIVACY.md](./PRIVACY.md). Locale is URL-only (`/` = EN, `/de` = DE) — `detectBrowserLanguage` is disabled (no `i18n_redirected` cookie). Theme preference uses `localStorage` (`nuxt-color-mode`); a manual language switch sets the `dc_locale` cookie. No marketing cookies / Google Analytics. Hosted on Vercel with Vercel Analytics + Speed Insights for usage/performance.

## How availability is determined

Checks use a **DNS heuristic** (NS + SOA via DoH), not a registry or RDAP API:

| Signal | Interpretation |
|--------|----------------|
| NXDOMAIN / empty NS and SOA | Likely available |
| NS or SOA present | Likely taken |
| Lookup error | Shown as "Check failed", never as available (fail-closed) |

Registered names without public NS, premium/reserved names, or registry holds can be misclassified. **Always confirm with a registrar before purchasing.**

## Tech stack

- **Nuxt 4** (static output, Nitro preset `cloudflare-pages-static`)
- **Nuxt UI 4** + **Tailwind CSS 4**
- **Geist** and **Geist Mono**, self-hosted via Fontsource
- **@nuxtjs/i18n**, **@nuxtjs/seo**, **nuxt-security**
- **Zod** validation
- **Vitest** tests
- **pnpm** package manager
- **Wrangler** for Pages preview/deploy

## Design

Colors, type, spacing, states, and motion are defined in [DESIGN.md](./DESIGN.md). The tokens live in `assets/css/main.css`, component defaults in `app.config.ts`.

## Prerequisites

- Node.js **22.17+** (CI uses Node 24)
- pnpm **9.x**

## Setup

```bash
git clone https://github.com/JPProfessionals/domain-checker.git
cd domain-checker
pnpm install
```

Create `.env` (see `.env.example`):

```env
NUXT_PUBLIC_SITE_URL=https://domain.jpprofessionals.de
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Development server |
| `pnpm build` | Production static build |
| `pnpm preview` | Preview with Wrangler Pages |
| `pnpm run deploy` | Deploy to Cloudflare Pages project `domain-checker` |
| `pnpm lint` / `pnpm lint:fix` | ESLint |
| `pnpm typecheck` | TypeScript |
| `pnpm test` / `pnpm test:coverage` | Vitest |

## Deployment

The live site runs on **Vercel**. `middleware.ts` is a Vercel Routing Middleware: it sends first-time visitors from DE/AT/CH from `/` to `/de`, and a manual language choice always wins.

`vercel.json` turns off Vercel's Nuxt preset, which answers every unknown URL with `200.html` and status 200. Without it Vercel serves `dist` as plain static files and unknown URLs get `404.html` with status 404.

### Cloudflare Pages (alternative)

The static output also deploys to Cloudflare Pages (config in `wrangler.toml`), without that redirect:

```bash
pnpm build
pnpm run deploy
```

Or connect the GitHub repo to Cloudflare Pages and set:

- Build command: `pnpm install --frozen-lockfile && pnpm build`
- Output directory: `dist` (Nitro `cloudflare-pages-static` preset)
- Env: `NUXT_PUBLIC_SITE_URL`

### Docker (optional)

The image builds the static site and serves it with nginx on port **8080**:

```bash
docker build --build-arg NUXT_PUBLIC_SITE_URL=https://your-domain.com -t domain-checker .
docker run -p 8080:8080 domain-checker
```

Docker is meant for local/offline demos.

## Limits & validation

| Rule | Value |
|------|--------|
| Domain label length | 1–63 characters (Punycode form for IDNs) |
| Label charset | Alphanumeric + hyphens; umlauts/IDNs are looked up as Punycode |
| Pasted input | `example.com` or `https://www.example.de/path` is split into label + TLD |
| TLDs per check | Max **50** (allowlisted from `data/tlds.json`) |
| DoH concurrency | 5 parallel lookups |
| Deep links | `?search=` and `?tlds=` are validated / allowlisted before auto-search; the URL is updated after each search (`?search=example&tlds=com,de`) |

## Environment variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NUXT_PUBLIC_SITE_URL` | Canonical public URL (SEO) | Recommended |
| `NODE_ENV` | `development` / `production` | Auto |

No third-party registrar API keys are required.

## Security notes

- No backend API or private secrets in the static build
- CSP and related headers configured via `nuxt-security`
- Query-string TLDs must match the static allowlist
- WHOIS open-links only accept safe domain hostnames

## CI

GitHub Actions (`CI`) on `main` and pull requests: install (frozen lockfile) → lint → typecheck → test with coverage → build.

---

Developed by [JPProfessionals](https://jpprofessionals.de)

## License

[MIT](./LICENSE) © JPProfessionals
