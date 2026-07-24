import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setTokenCookies, setAccessTokenCookie, getAccessTokenCookie, getRefreshTokenCookie, clearTokenCookies } from './access-token-cookie'

describe('token cookies', () => {
  let cookieStore: Record<string, string>

  beforeEach(() => {
    cookieStore = {}
    vi.stubGlobal('document', {
      get cookie() {
        return Object.entries(cookieStore)
          .map(([k, v]) => `${k}=${v}`)
          .join('; ')
      },
      set cookie(value: string) {
        const [pair] = value.split('; ')
        const [key, val] = pair.split('=')
        cookieStore[key] = val
      },
    })
  })

  describe('setTokenCookies', () => {
    it('sets both access_token and refresh_token cookies', () => {
      setTokenCookies({
        access_token: 'jwt-token-abc',
        refresh_token: 'refresh-xyz',
        token_type: 'Bearer',
        expires_in: 3600,
      })

      expect(cookieStore['access_token']).toBe('jwt-token-abc')
      expect(cookieStore['refresh_token']).toBe('refresh-xyz')
      expect(document.cookie).toContain('access_token=jwt-token-abc')
      expect(document.cookie).toContain('refresh_token=refresh-xyz')
    })

    it('does not expose user data in cookie', () => {
      setTokenCookies({
        access_token: 'jwt-token',
        refresh_token: 'secret-refresh',
        token_type: 'Bearer',
        expires_in: 3600,
      })

      expect(document.cookie).not.toContain('full_name')
      expect(document.cookie).not.toContain('user_id')
    })
  })

  describe('setAccessTokenCookie (alias)', () => {
    it('is the same function as setTokenCookies', () => {
      expect(setAccessTokenCookie).toBe(setTokenCookies)
    })
  })

  describe('getAccessTokenCookie', () => {
    it('returns access token from cookie', () => {
      cookieStore['access_token'] = 'jwt-token-abc'
      cookieStore['other'] = 'value'

      expect(getAccessTokenCookie()).toBe('jwt-token-abc')
    })

    it('returns null when no access token', () => {
      cookieStore['other'] = 'value'

      expect(getAccessTokenCookie()).toBeNull()
    })
  })

  describe('getRefreshTokenCookie', () => {
    it('returns refresh token from cookie', () => {
      cookieStore['refresh_token'] = 'refresh-xyz'
      cookieStore['other'] = 'value'

      expect(getRefreshTokenCookie()).toBe('refresh-xyz')
    })

    it('returns null when no refresh token', () => {
      cookieStore['other'] = 'value'

      expect(getRefreshTokenCookie()).toBeNull()
    })
  })

  describe('clearTokenCookies', () => {
    it('clears both access_token and refresh_token cookies', () => {
      cookieStore['access_token'] = 'jwt'
      cookieStore['refresh_token'] = 'ref'

      clearTokenCookies()

      expect(cookieStore['access_token']).toBe('')
      expect(cookieStore['refresh_token']).toBe('')
    })
  })
})
