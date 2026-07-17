import { z } from 'zod'

export const registerSchema = z.object({
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^0\d{9,10}$/, 'Phone number must be 10-11 digits starting with 0'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one digit'),
  full_name: z
    .string()
    .min(1, 'Full name is required')
    .max(100, 'Full name must be at most 100 characters'),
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
  identifier: z.string().min(1, 'Phone or email is required'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
