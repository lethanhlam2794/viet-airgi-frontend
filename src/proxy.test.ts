import { describe, it, expect } from 'vitest'
import { normalizeVietnameseCanonicalUrl } from './i18n/canonical-url'

describe('normalizeVietnameseCanonicalUrl', () => {
  describe('locale-less paths', () => {
    it('redirects / to /vi', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/'), 'GET')).toBe('/vi')
    })

    it('redirects /cart to /vi/cart', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/cart'), 'GET')).toBe('/vi/cart')
    })

    it('redirects /checkout with query', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/checkout?step=payment'), 'GET')).toBe('/vi/checkout?step=payment')
    })

    it('redirects /products to /vi/products', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/products'), 'GET')).toBe('/vi/products')
    })
  })

  describe('legacy en/ja paths', () => {
    it('redirects /en to /vi', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/en'), 'GET')).toBe('/vi')
    })

    it('redirects /ja to /vi', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/ja'), 'GET')).toBe('/vi')
    })

    it('redirects /en/cart to /vi/cart', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/en/cart'), 'GET')).toBe('/vi/cart')
    })

    it('redirects /ja/checkout?x=1 to /vi/checkout?x=1', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/ja/checkout?x=1'), 'GET')).toBe('/vi/checkout?x=1')
    })

    it('redirects /en/login to /vi/login', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/en/login'), 'GET')).toBe('/vi/login')
    })

    it('redirects /ja/register to /vi/register', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/ja/register'), 'GET')).toBe('/vi/register')
    })
  })

  describe('vi paths do not redirect', () => {
    it('returns null for /vi', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/vi'), 'GET')).toBeNull()
    })

    it('returns null for /vi/cart', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/vi/cart'), 'GET')).toBeNull()
    })

    it('returns null for /vi/checkout', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/vi/checkout'), 'GET')).toBeNull()
    })
  })

  describe('non-GET/HEAD methods', () => {
    it('returns null for POST', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/en/cart'), 'POST')).toBeNull()
    })

    it('returns null for PUT', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/en/cart'), 'PUT')).toBeNull()
    })
  })

  describe('excluded paths', () => {
    it('returns null for /api/health', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/api/health'), 'GET')).toBeNull()
    })

    it('returns null for /_next/static/chunk.js', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/_next/static/chunk.js'), 'GET')).toBeNull()
    })

    it('returns null for /_vercel/insights', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/_vercel/insights'), 'GET')).toBeNull()
    })

    it('returns null for /favicon.ico', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/favicon.ico'), 'GET')).toBeNull()
    })

    it('returns null for /robots.txt', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/robots.txt'), 'GET')).toBeNull()
    })

    it('returns null for /images/logo.png', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/images/logo.png'), 'GET')).toBeNull()
    })
  })

  describe('boundary cases', () => {
    it('redirects /enigma to /vi/enigma (not matched as en locale)', () => {
      expect(normalizeVietnameseCanonicalUrl(new URL('http://localhost/enigma'), 'GET')).toBe('/vi/enigma')
    })

    it('normalizes double-slashed URL (URL constructor strips double slashes)', () => {
      const result = normalizeVietnameseCanonicalUrl(new URL('http://localhost//en/cart'), 'GET')
      expect(result).toBe('/vi/cart')
    })
  })
})
