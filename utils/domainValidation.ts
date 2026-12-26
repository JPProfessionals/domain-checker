import { z } from 'zod'

/** RFC 1035 single-label limit for the domain name without TLD. */
export const DOMAIN_LABEL_MAX = 63
export const DOMAIN_LABEL_MIN = 1
export const MAX_TLDS_PER_CHECK = 50

/** Domain label without TLD (e.g. "example", not "example.com"). */
export const DOMAIN_LABEL_REGEX = /^[a-zA-Z0-9]([-a-zA-Z0-9]*[a-zA-Z0-9])?$/

/** Safe hostname for WHOIS links and display (no path/query/scheme). */
export const SAFE_DOMAIN_REGEX = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/

export type TranslateFn = (key: string, named: Record<string, unknown>) => string

export type DomainInputError = 'empty' | 'tooLong' | 'invalid' | 'unknownTld'

export type ParsedDomainInput =
  | {
    ok: true
    /** ASCII (Punycode) label used for lookups and links. */
    label: string
    /** The label as the user wrote it (Unicode), for display only. */
    displayLabel: string
    /** Allowlisted TLD found in the input, with leading dot (e.g. ".co.uk"). */
    tld?: string
  }
  | { ok: false, error: DomainInputError, tld?: string }

// Invisible characters that tend to come along with pasted text.
const INVISIBLE_CHARS_REGEX = /[\u00AD\u200B\u2060\uFEFF]/g

// Registry-operated second levels. "example.co.at" must not be read as "co" + ".at"
// just because ".co.at" is missing from the TLD list.
const SECOND_LEVEL_SUFFIXES = new Set(['ac', 'co', 'com', 'edu', 'gov', 'gv', 'ne', 'net', 'or', 'org'])

/** Convert a hostname to ASCII via the URL parser (IDNA/UTS 46). Null if the parser rejects it. */
function toAsciiHost(host: string): string | null {
  // The suffix keeps numeric names such as "123" from being parsed as IPv4 addresses.
  const suffix = '.invalid'
  try {
    const { hostname } = new URL(`http://${host}${suffix}`)
    return hostname.endsWith(suffix) ? hostname.slice(0, -suffix.length) : null
  } catch {
    return null
  }
}

/**
 * Turn whatever the user typed or pasted ("Example", "example.co.uk",
 * "https://www.example.de/path", "m\u00FCnchen.de") into a label and an optional TLD.
 * The resulting label always satisfies DOMAIN_LABEL_REGEX.
 */
export function parseDomainInput(raw: string, allowedTlds: ReadonlySet<string>): ParsedDomainInput {
  const host = raw
    .replace(INVISIBLE_CHARS_REGEX, '')
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/^(?:[a-z][a-z0-9+.-]*:)?\/\//, '') // scheme
    .replace(/[/?#\\].*$/s, '') // path, query, hash
    .replace(/^.*@/, '') // credentials / mail address
    .replace(/:\d*$/, '') // port
    .replace(/\.+$/, '') // root dot

  if (!host) return { ok: false, error: raw.trim() ? 'invalid' : 'empty' }
  // The URL parser would silently drop or decode these.
  if (/[\s%]/.test(host)) return { ok: false, error: 'invalid' }

  const asciiHost = toAsciiHost(host)
  if (!asciiHost) return { ok: false, error: 'invalid' }

  const labels = asciiHost.split('.')
  let labelIndex = 0
  let tld: string | undefined

  if (labels.length > 1) {
    // The longest known suffix wins (".co.uk" before ".uk"); subdomains such as "www" are dropped.
    for (let i = 1; i < labels.length; i++) {
      const suffix = `.${labels.slice(i).join('.')}`
      if (allowedTlds.has(suffix)) {
        tld = suffix
        labelIndex = i - 1
        break
      }
    }
    if (!tld) return { ok: false, error: 'unknownTld', tld: `.${labels.at(-1)}` }
  }

  const label = labels[labelIndex] ?? ''
  if (labelIndex > 0 && labels[labelIndex - 1] !== 'www' && SECOND_LEVEL_SUFFIXES.has(label)) {
    return { ok: false, error: 'unknownTld', tld: `.${label}${tld}` }
  }
  if (label.length > DOMAIN_LABEL_MAX) return { ok: false, error: 'tooLong' }
  if (!isValidDomainLabel(label)) return { ok: false, error: 'invalid' }

  const unicodeLabels = host.split(/[.\u3002\uFF0E\uFF61]/)
  const displayLabel = unicodeLabels.length === labels.length
    ? unicodeLabels[labelIndex] ?? label
    : label

  return { ok: true, label, displayLabel, tld }
}

const INPUT_ERROR_KEYS: Record<DomainInputError, string> = {
  empty: 'schema.searchMin',
  tooLong: 'schema.searchMax',
  invalid: 'schema.searchRegex',
  unknownTld: 'schema.unknownTld',
}

export function createDomainSearchSchema(t: TranslateFn, allowedTlds: ReadonlySet<string>) {
  return z.object({
    search: z.string().superRefine((value, ctx) => {
      const parsed = parseDomainInput(value, allowedTlds)
      if (parsed.ok) return
      ctx.addIssue({
        code: 'custom',
        message: t(INPUT_ERROR_KEYS[parsed.error], { max: DOMAIN_LABEL_MAX, tld: parsed.tld ?? '' }),
      })
    }),
  })
}

export function isValidDomainLabel(value: string): boolean {
  return (
    value.length >= DOMAIN_LABEL_MIN
    && value.length <= DOMAIN_LABEL_MAX
    && DOMAIN_LABEL_REGEX.test(value)
  )
}

export function isSafeDomainName(value: string): boolean {
  return value.length <= 253 && SAFE_DOMAIN_REGEX.test(value)
}

/**
 * Normalize TLD tokens (ensure leading dot) and keep only allowlisted values.
 * Drops unknown TLDs so query-string injection cannot invent arbitrary suffixes.
 * Does not shorten the list unless the caller asks for it via `max`.
 */
export function filterAllowedTlds(
  tlds: readonly string[],
  allowedTlds: ReadonlySet<string>,
  max = Number.POSITIVE_INFINITY,
): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const raw of tlds) {
    if (typeof raw !== 'string' || !raw.trim()) continue
    const normalized = raw.startsWith('.') ? raw : `.${raw}`
    if (!allowedTlds.has(normalized) || seen.has(normalized)) continue
    seen.add(normalized)
    result.push(normalized)
    if (result.length >= max) break
  }

  return result
}

/** Build allowlist from static TLD data names (with or without leading dot). */
export function buildAllowedTldSet(tldNames: readonly string[]): Set<string> {
  return new Set(
    tldNames.map(name => (name.startsWith('.') ? name : `.${name}`)),
  )
}
