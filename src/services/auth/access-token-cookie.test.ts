import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setAccessTokenCookie } from './access-token-cookie'

describe('setAccessTokenCookie', () => {
  beforeEach(() => {
    vi.stubGlobal('document', { cookie: '' })
  })

  it('sets cookie with Path=/, SameSite=Lax, and Max-Age from expires_in', () => {
    setAccessTokenCookie({
      access_token: 'jwt-token-abc',
      refresh_token: 'refresh-xyz',
      token_type: 'Bearer',
      expires_in: 3600,
      user: {
        user_id: 'usr_1',
        full_name: 'Test',
        phone: '0901234567',
        email: 'test@test.com',
      },
    })

    const cookie = document.cookie
    expect(cookie).toContain('access_token=jwt-token-abc')
    expect(cookie).toContain('Path=/')
    expect(cookie).toContain('SameSite=Lax')
    expect(cookie).toContain('Max-Age=3600')
  })

  it('omits Secure in non-production environment', () => {
    setAccessTokenCookie({
      access_token: 'jwt-token-abc',
      refresh_token: 'refresh-xyz',
      token_type: 'Bearer',
      expires_in: 60,
      user: {
        user_id: 'usr_1',
        full_name: 'Test',
        phone: '0901234567',
        email: 'test@test.com',
      },
    })

    expect(document.cookie).not.toContain('Secure')
  })

  it('does not include Max-Age when expires_in is undefined', () => {
    setAccessTokenCookie({
      access_token: 'jwt-token-session',
      refresh_token: 'refresh-xyz',
      token_type: 'Bearer',
      expires_in: 0,
      user: {
        user_id: 'usr_1',
        full_name: 'Test',
        phone: '0901234567',
        email: 'test@test.com',
      },
    })

    expect(document.cookie).not.toContain('Max-Age')
  })

  it('does not expose refresh_token or user data in cookie', () => {
    setAccessTokenCookie({
      access_token: 'jwt-token',
      refresh_token: 'secret-refresh',
      token_type: 'Bearer',
      expires_in: 3600,
      user: {
        user_id: 'usr_1',
        full_name: 'Test',
        phone: '0901234567',
        email: 'test@test.com',
      },
    })

    expect(document.cookie).not.toContain('refresh_token')
    expect(document.cookie).not.toContain('secret-refresh')
    expect(document.cookie).not.toContain('full_name')
    expect(document.cookie).not.toContain('user_id')
  })
})
