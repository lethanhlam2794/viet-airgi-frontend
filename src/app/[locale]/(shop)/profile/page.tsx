'use client'

import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { selectAuthUser, selectAuthStatus } from '@/store/auth/auth-selectors'
import { User, Mail, Phone, Globe, Activity, ArrowLeft } from 'lucide-react'
import { Link } from '@/i18n/navigation'

export default function ProfilePage() {
  const t = useTranslations('auth')
  const router = useRouter()
  const user = useSelector(selectAuthUser)
  const status = useSelector(selectAuthStatus)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="storefront-container flex min-h-[400px] items-center justify-center py-12">
        <div className="border-primary-green-strong h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="storefront-container py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-subdued-text hover:text-primary-green-strong mb-6 inline-flex items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Trang chủ
        </Link>

        <div className="bg-surface border-border overflow-hidden rounded-xl border shadow-sm">
          {/* Header Card Banner */}
          <div className="bg-gradient-to-r from-primary-green-strong to-primary-green-light px-8 py-10 text-white">
            <div className="flex items-center gap-4">
              <div className="bg-surface/20 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 backdrop-blur-md">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user.fullName}</h1>
                <p className="text-white/80 text-sm mt-0.5">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="divide-y divide-border px-8 py-6">
            {/* Full Name */}
            <div className="grid grid-cols-[32px_1fr] py-4 items-center">
              <User className="text-subdued-text h-5 w-5" />
              <div>
                <p className="text-subdued-text text-xs font-medium uppercase tracking-wider">
                  Họ và tên
                </p>
                <p className="text-foreground text-base font-semibold mt-0.5">{user.fullName}</p>
              </div>
            </div>

            {/* Email */}
            <div className="grid grid-cols-[32px_1fr] py-4 items-center">
              <Mail className="text-subdued-text h-5 w-5" />
              <div>
                <p className="text-subdued-text text-xs font-medium uppercase tracking-wider">
                  Email
                </p>
                <p className="text-foreground text-base font-semibold mt-0.5">{user.email}</p>
              </div>
            </div>

            {/* Phone */}
            <div className="grid grid-cols-[32px_1fr] py-4 items-center">
              <Phone className="text-subdued-text h-5 w-5" />
              <div>
                <p className="text-subdued-text text-xs font-medium uppercase tracking-wider">
                  Số điện thoại
                </p>
                <p className="text-foreground text-base font-semibold mt-0.5">
                  {user.phone || 'Chưa cung cấp'}
                </p>
              </div>
            </div>

            {/* Country */}
            <div className="grid grid-cols-[32px_1fr] py-4 items-center">
              <Globe className="text-subdued-text h-5 w-5" />
              <div>
                <p className="text-subdued-text text-xs font-medium uppercase tracking-wider">
                  Quốc gia / Vùng lãnh thổ
                </p>
                <p className="text-foreground text-base font-semibold mt-0.5">
                  {user.countryCode === 'VN'
                    ? 'Việt Nam (VN)'
                    : user.countryCode === 'US'
                      ? 'United States (US)'
                      : user.countryCode === 'JP'
                        ? 'Japan (JP)'
                        : user.countryCode || 'Việt Nam (VN)'}
                </p>
              </div>
            </div>


            {/* Status */}
            <div className="grid grid-cols-[32px_1fr] py-4 items-center">
              <Activity className="text-subdued-text h-5 w-5" />
              <div>
                <p className="text-subdued-text text-xs font-medium uppercase tracking-wider">
                  Trạng thái hoạt động
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-success-soft text-success-strong inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-success-strong"></span>
                    {user.status === 'active' ? 'Đang hoạt động' : user.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
