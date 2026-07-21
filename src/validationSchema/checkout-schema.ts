import { z } from 'zod'

const PHONE_REGEX = /^(0[3|5|7|8|9]|01[2|6|8|9])[0-9]{8}$/

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Vui lòng nhập họ tên')
    .max(100, 'Họ tên không quá 100 ký tự')
    .transform((v) => v.trim()),
  phone: z
    .string()
    .min(1, 'Vui lòng nhập số điện thoại')
    .regex(PHONE_REGEX, 'Số điện thoại không hợp lệ')
    .transform((v) => v.trim()),
  province: z
    .string()
    .min(1, 'Vui lòng chọn tỉnh/thành phố'),
  district: z
    .string()
    .min(1, 'Vui lòng chọn quận/huyện'),
  ward: z
    .string()
    .min(1, 'Vui lòng chọn phường/xã'),
  address: z
    .string()
    .min(1, 'Vui lòng nhập địa chỉ chi tiết')
    .max(200, 'Địa chỉ không quá 200 ký tự')
    .transform((v) => v.trim()),
  note: z
    .string()
    .max(500, 'Ghi chú không quá 500 ký tự')
    .transform((v) => v.trim())
    .optional(),
  paymentMethod: z.enum(['cod', 'qr']),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>
