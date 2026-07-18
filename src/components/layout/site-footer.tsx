'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import Image from 'next/image'

export function SiteFooter() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('footer')

  const handleLocaleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLocale = e.target.value
    if (nextLocale && nextLocale !== locale) {
      router.push(pathname, { locale: nextLocale })
    }
  }

  return (
    <footer className="border-t border-border bg-surface-subtle py-10 text-content text-xs leading-relaxed" role="contentinfo">
      <div className="storefront-container grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">

        {/* Column 1: Company Information */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-content-strong uppercase tracking-tight text-sm mb-2 flex items-center gap-1">
              <span>{t('companyTagline')}</span>
              <span className="font-extrabold text-primary-green-strong">VIET</span>
              <span className="font-extrabold text-secondary-gold">AGRI</span>
              <span>.INFO</span>
            </h3>
            <div className="space-y-1 text-content-muted">
              <p>{t('taxId')}</p>
              <p>
                <span className="font-semibold text-content">{t('addressLabel')}</span>{' '}
                {t('addressValue')}
              </p>
              <p>
                <span className="font-semibold text-content">{t('phoneLabel')}</span>{' '}
                <a href="tel:0767191919" className="text-primary-green-strong hover:underline">
                  0767.19.19.19
                </a>{' '}
                - <span className="font-semibold text-content">{t('emailLabel')}</span>{' '}
                <a href="mailto:contact@vietagri.info" className="text-primary-green-strong hover:underline">
                  contact@vietagri.info
                </a>
              </p>
              <p className="pt-1 text-[11px] text-content-subtle">
                {t('copyright')}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h4 className="font-bold text-content-strong uppercase text-xs mb-1.5">
              {t('ownerTitle')}
            </h4>
            <p className="text-content-muted">
              <span className="font-semibold text-content">{t('ownerManagerLabel')}</span>{' '}
              {t('ownerManagerValue')}
            </p>
          </div>
        </div>

        {/* Column 2: Policies */}
        <div className="md:pl-6">
          <h3 className="font-bold text-content-strong uppercase tracking-tight text-sm mb-3">
            {t('policiesTitle')}
          </h3>
          <ul className="space-y-2.5 font-medium text-content">
            <li>
              <span className="hover:text-primary-green-strong cursor-pointer transition-colors">
                {t('operatingRegulations')}
              </span>
            </li>
            <li>
              <span className="hover:text-primary-green-strong cursor-pointer transition-colors">
                {t('privacyPolicy')}
              </span>
            </li>
            <li>
              <span className="hover:text-primary-green-strong cursor-pointer transition-colors">
                {t('disputeResolution')}
              </span>
            </li>
          </ul>
        </div>

        {/* Column 3: Trust Badges, Socials & Language switcher */}
        <div className="space-y-5">
          {/* Trust Badges */}
          <div className="flex items-center gap-4 flex-wrap">
            <a
              target="_blank"
              href="http://online.gov.vn/Home/WebDetails/121257"
              title="Bộ Công Thương"
              rel="nofollow"
              className="inline-block hover:opacity-90 transition-opacity"
            >
              <Image
                src="/images/bo-cong-thuong.png"
                alt="Bộ Công Thương"
                width={120}
                height={40}
                className="h-10 w-auto object-contain"
              />
            </a>
            <a
              title="Chứng nhận Tick Đỏ ECheck Verified"
              target="_blank"
              href="https://echeck.numbala.com/tick-do-echeck-verified.htm"
              className="inline-block hover:opacity-90 transition-opacity"
            >
              <Image
                src="/images/echeck1.svg"
                alt="Tick Đỏ ECheck Verified"
                width={80}
                height={40}
                className="h-10 w-auto object-contain"
              />
            </a>
          </div>

          {/* Language Switcher */}
          <div className="space-y-1.5">
            <label htmlFor="footer-lang-switcher" className="block font-semibold text-content-strong">
              {t('languageSwitcher')}
            </label>
            <select
              id="footer-lang-switcher"
              value={locale}
              onChange={handleLocaleChange}
              className="border border-outline-strong rounded bg-surface text-content text-xs px-3 py-1.5 outline-none focus:border-primary-green focus:ring-1 focus:ring-primary-green w-full max-w-[200px] cursor-pointer"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
              <option value="ja">日本語</option>
            </select>
          </div>
        </div>

      </div>
    </footer>
  )
}