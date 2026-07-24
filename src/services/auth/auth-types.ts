export const OTP_PURPOSE = {
  ACCOUNT_ACTIVATION: 'account_activation',
} as const

export type OtpPurpose = (typeof OTP_PURPOSE)[keyof typeof OTP_PURPOSE]

export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiErrorBody {
  success: false
  message: string
  code_message?: string
  errors?: Record<string, string[]>
}

export type AuthSuccess<T> = { kind: 'success'; data: T }

export type AuthFailure = {
  kind: 'error'
  status: number
  message: string
  code_message?: string
  errors?: Record<string, string[]>
}

export type AuthResult<T> = AuthSuccess<T> | AuthFailure

export interface RegisterPayload {
  email: string
  password: string
  confirm_password?: string
  fullName: string
  phone?: string
  countryCode?: string
}

export interface RegisterData {
  user_id: string
  email: string
  activation_required: boolean
  otp_expires_in: number
  countryCode: string | null
}

export interface VerifyOtpPayload {
  email: string
  otp: string
  purpose: OtpPurpose
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginData {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: 'Bearer'
}

export interface RefreshTokenPayload {
  refresh_token: string
}

export interface UserProfile {
  id: string
  email: string
  fullName: string
  phone: string | null
  role: 'buyer'
  status: 'pending_verification' | 'active' | 'suspended'
  countryCode: string | null
}
