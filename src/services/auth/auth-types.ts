export interface AuthCommandResponse {
  success: boolean
  code_message?: string
  message?: string
  errors?: Record<string, string[]>
}

export interface RegisterPayload {
  phone: string
  email: string
  password: string
  full_name: string
}

export interface RegisterData {
  user_id: string
  phone: string
  otp_required: boolean
  otp_expires_in: number
}

export interface RegisterResponse extends AuthCommandResponse {
  data?: RegisterData
}

export interface VerifyOtpPayload {
  user_id: string
  phone: string
  otp: string
  purpose: 'register' | 'forgot-password' | 'change-phone'
}

export interface VerifyOtpData {
  user_id: string
  verified: boolean
}

export interface VerifyOtpResponse extends AuthCommandResponse {
  data?: VerifyOtpData
}

export interface LoginPayload {
  identifier: string
  password: string
}

export interface LoginUser {
  user_id: string
  full_name: string
  phone: string
  email: string
}

export interface LoginData {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: LoginUser
}

export interface LoginResponse extends AuthCommandResponse {
  data?: LoginData
}

export type AuthSuccess<T> = { kind: 'success'; data: T }

export type AuthFailure = { kind: 'error'; status: number; message: string; code_message?: string }

export type AuthResult<T> = AuthSuccess<T> | AuthFailure
