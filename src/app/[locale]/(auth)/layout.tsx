import { getTranslations, getLocale } from 'next-intl/server'
import Image from 'next/image'
import { LocaleSwitcher } from '@/components/layout/locale-switcher'
import { SiteFooter } from '@/components/layout/site-footer'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const t = await getTranslations('auth')

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted font-sans">
      {/* 1. Header Bar */}
      <header className="bg-surface flex h-16 w-full items-center justify-between border-b border-border px-6 md:px-16">
        {/* Left Side: Brand Logo */}
        <a
          href={`/${locale}`}
          className="hover:opacity-90 inline-flex items-center shrink-0 transition-opacity"
        >
          <Image
            src="/images/logo-viet-agri-v2.png"
            alt="Viet Agri"
            width={150}
            height={48}
            priority
            className="h-12 w-auto"
          />
        </a>

        {/* Right Side: Language Switcher */}
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
        </div>
      </header>

      {/* 2. Main Blue Gradient Hero Banner */}
      <main className="flex-1 flex items-center justify-center bg-gradient-to-r from-auth-gradient-from via-auth-gradient-via to-auth-gradient-to py-12 md:py-16 px-6 lg:px-16 min-h-[calc(100vh-64px-72px)]">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Panel: Graphic and Slogans */}
          <div className="flex flex-col items-center lg:items-start text-on-color text-center lg:text-left space-y-6">
            <div className="space-y-4 max-w-lg">
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
                {t('heroTitle')}
              </h1>
              <p className="text-auth-banner-foreground text-base md:text-lg">
                {t('heroDescription')}
              </p>
            </div>
            
            {/* The beautiful generated 3D image graphic */}
            <div className="relative w-full max-w-[360px] md:max-w-[420px] aspect-square mx-auto lg:mx-0 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
              <img
                src="/images/auth-banner-graphic.jpg"
                alt="Global Sourcing & Logistics 3D Render"
                className="w-full h-full object-contain pointer-events-none drop-shadow-lg"
              />
            </div>
          </div>

          {/* Right Panel: Auth Form Card */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="w-full max-w-[440px] flex flex-col items-center justify-center">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* 3. Footer Bar */}
      <SiteFooter />
    </div>
  )
}
