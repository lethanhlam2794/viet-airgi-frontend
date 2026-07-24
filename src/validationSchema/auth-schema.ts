import { z } from 'zod'

export const registerSchema = z.object({
  phone: z
    .string()
    .regex(/^0\d{9,10}$/, 'Phone number must be 10-11 digits starting with 0')
    .or(z.literal(''))
    .optional(),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(60, 'Password must be at most 60 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one digit')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character'),
  full_name: z
    .string()
    .min(1, 'Full name is required')
    .max(100, 'Full name must be at most 100 characters'),
  countryCode: z.string().max(10).optional(),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

export const verifyOtpSchema = z.object({
  otp: z
    .string()
    .min(1, 'OTP is required')
    .regex(/^\d{6}$/, 'OTP must be exactly 6 digits'),
})

export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const multistepRegisterSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^0\d{9,10}$/, 'Phone number must be 10-11 digits starting with 0'),
  full_name: z
    .string()
    .min(1, 'Full name is required')
    .max(100, 'Full name must be at most 100 characters'),
  company_name: z.string().optional(),
  countryCode: z.string().max(10).optional(),
  password: z
    .string()
    .min(6, 'Mật khẩu phải từ 6 đến 20 ký tự')
    .max(20, 'Mật khẩu phải từ 6 đến 20 ký tự')
    .regex(/^[^\s]+$/, 'Mật khẩu không được chứa khoảng trắng')
    .refine((val) => !/(.)\1/.test(val), 'Mật khẩu không được chứa ký tự lặp liên tiếp')
    .refine((val) => {
      let score = 0
      if (/[a-z]/.test(val)) score++
      if (/[A-Z]/.test(val)) score++
      if (/[0-9]/.test(val)) score++
      if (/[^a-zA-Z0-9]/.test(val)) score++
      return score >= 2
    }, 'Mật khẩu phải chứa ít nhất 2 loại ký tự khác nhau'),
})

export type MultistepRegisterValues = z.infer<typeof multistepRegisterSchema>

