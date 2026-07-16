import type { LoginData } from './auth-types'

export function setAccessTokenCookie(data: LoginData): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  const maxAge = data.expires_in ? `; Max-Age=${data.expires_in}` : ''

  document.cookie = `access_token=${data.access_token}; Path=/${secure}; SameSite=Lax${maxAge}`
}
