import { describe, it, expect } from 'vitest'
import { routing } from './routing'

describe('i18n routing', () => {
  it('declares vi as the only supported locale', () => {
    expect(routing.locales).toEqual(['vi'])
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
