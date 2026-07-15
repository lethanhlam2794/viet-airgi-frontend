import { describe, it, expect } from 'vitest'
import { routing } from './routing'

describe('i18n routing', () => {
  it('declares vi, en, ja as supported locales', () => {
    expect(routing.locales).toEqual(['vi', 'en', 'ja'])
  })

  it('sets vi as the default locale', () => {
    expect(routing.defaultLocale).toBe('vi')
  })

  it('uses always locale prefix', () => {
    expect(routing.localePrefix).toBe('always')
  })

  it('does not include unsupported locales', () => {
    expect(routing.locales).not.toContain('fr')
    expect(routing.locales).not.toContain('de')
  })
})
