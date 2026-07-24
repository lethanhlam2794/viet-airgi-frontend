import type { LoginData } from './auth-types'

export function setTokenCookies(data: LoginData): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  const maxAge = data.expires_in ? `; Max-Age=${data.expires_in}` : ''

  document.cookie = `access_token=${data.access_token}; Path=/${secure}; SameSite=Lax${maxAge}`
  document.cookie = `refresh_token=${data.refresh_token}; Path=/${secure}; SameSite=Lax${maxAge}`
}

export function getAccessTokenCookie(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)access_token=([^;]*)/)
  return match ? match[1] : null
}

export function getRefreshTokenCookie(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)refresh_token=([^;]*)/)
  return match ? match[1] : null
}

export function clearTokenCookies(): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  document.cookie = `access_token=; Path=/; Max-Age=0; SameSite=Lax${secure}`
  document.cookie = `refresh_token=; Path=/; Max-Age=0; SameSite=Lax${secure}`
}

export { setTokenCookies as setAccessTokenCookie }
