import { describe, it, expect } from 'vitest'
import {
  buildAllowedTldSet,
  createDomainSearchSchema,
  filterAllowedTlds,
  isSafeDomainName,
  isValidDomainLabel,
  MAX_TLDS_PER_CHECK,
  parseDomainInput,
} from '../utils/domainValidation'

const t = (key: string) => key

describe('domainValidation', () => {
  it('validates domain labels', () => {
    expect(isValidDomainLabel('example')).toBe(true)
    expect(isValidDomainLabel('x')).toBe(true)
    expect(isValidDomainLabel('')).toBe(false)
    expect(isValidDomainLabel('münchen')).toBe(false)
    expect(isValidDomainLabel('example.com')).toBe(false)
    expect(isValidDomainLabel('-bad')).toBe(false)
    expect(isValidDomainLabel('a'.repeat(64))).toBe(false)
  })

  it('validates safe full domain names', () => {
    expect(isSafeDomainName('example.com')).toBe(true)
    expect(isSafeDomainName('sub.example.co.uk')).toBe(true)
    expect(isSafeDomainName('https://evil.com')).toBe(false)
    expect(isSafeDomainName('example.com/path')).toBe(false)
    expect(isSafeDomainName('example.com?q=1')).toBe(false)
  })

  it('allowlists and normalizes TLDs', () => {
    const allowed = buildAllowedTldSet(['.com', 'net', '.org'])
    expect(filterAllowedTlds(['com', '.net', '.evil', '.com', 'org'], allowed)).toEqual([
      '.com',
      '.net',
      '.org',
    ])
  })

  it('caps TLDs only when asked to', () => {
    const many = Array.from({ length: MAX_TLDS_PER_CHECK + 10 }, (_, i) => `.t${i}`)
    const allowed = buildAllowedTldSet(many)
    expect(filterAllowedTlds(many, allowed)).toHaveLength(many.length)
    expect(filterAllowedTlds(many, allowed, MAX_TLDS_PER_CHECK)).toHaveLength(MAX_TLDS_PER_CHECK)
  })

  it('rejects invalid search schema input', () => {
    const schema = createDomainSearchSchema(t, buildAllowedTldSet(['.com']))
    const messageFor = (search: string) => schema.safeParse({ search }).error?.issues[0]?.message

    expect(messageFor('')).toBe('schema.searchMin')
    expect(messageFor('a'.repeat(64))).toBe('schema.searchMax')
    expect(messageFor('foo_bar')).toBe('schema.searchRegex')
    expect(messageFor('example.nope')).toBe('schema.unknownTld')
    expect(schema.safeParse({ search: 'example' }).success).toBe(true)
    expect(schema.safeParse({ search: 'example.com' }).success).toBe(true)
  })
})

describe('parseDomainInput', () => {
  const allowed = buildAllowedTldSet(['.com', '.de', '.at', '.uk', '.co.uk'])
  const parse = (raw: string) => parseDomainInput(raw, allowed)

  it.each([
    ['example', 'example', undefined],
    ['  ExAmple ', 'example', undefined],
    ['x', 'x', undefined],
    ['123', '123', undefined],
    ['example.com', 'example', '.com'],
    ['example.com.', 'example', '.com'],
    ['example.co.uk', 'example', '.co.uk'],
    ['https://www.example.de/path?q=a@b.com#x', 'example', '.de'],
    ['//example.de:8080', 'example', '.de'],
    ['info@example.de', 'example', '.de'],
    ['shop.example.de', 'example', '.de'],
    ['www.co.de', 'co', '.de'],
  ])('normalizes %j', (raw, label, tld) => {
    expect(parse(raw)).toEqual({ ok: true, label, displayLabel: label, tld })
  })

  it('converts IDNs to Punycode and keeps Unicode for display', () => {
    expect(parse('München.de')).toEqual({
      ok: true,
      label: 'xn--mnchen-3ya',
      displayLabel: 'münchen',
      tld: '.de',
    })
    // Decomposed umlaut (u + combining diaeresis), as pasted from macOS
    expect(parse('mu\u0308nchen')).toMatchObject({ label: 'xn--mnchen-3ya', displayLabel: 'münchen' })
    expect(parse('www.straße.de')).toMatchObject({ label: 'xn--strae-oqa', displayLabel: 'straße' })
    // Ideographic full stop separates labels, too
    expect(parse('例え。com')).toMatchObject({ label: 'xn--r8jz45g', displayLabel: '例え', tld: '.com' })
  })

  it('only ever returns labels that pass the strict ASCII validation', () => {
    for (const raw of ['münchen', 'EXAMPLE', '例え', 'a-b']) {
      const parsed = parse(raw)
      expect(parsed.ok && isValidDomainLabel(parsed.label)).toBe(true)
    }
  })

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['https://', 'invalid'],
    ['foo bar', 'invalid'],
    ['foo%2Ebar', 'invalid'],
    ['foo_bar', 'invalid'],
    ['-foo', 'invalid'],
    ['foo-.de', 'invalid'],
    ['.de', 'invalid'],
    ['foo<bar', 'invalid'],
    ['a'.repeat(64), 'tooLong'],
    ['ü'.repeat(63), 'tooLong'],
    ['example.nope', 'unknownTld'],
  ])('rejects %j as %s', (raw, error) => {
    expect(parse(raw)).toMatchObject({ ok: false, error })
  })

  it('does not mistake an unlisted second-level suffix for the name', () => {
    expect(parse('example.co.at')).toEqual({ ok: false, error: 'unknownTld', tld: '.co.at' })
  })
})
