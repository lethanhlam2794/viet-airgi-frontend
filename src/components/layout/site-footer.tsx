import { useTranslations } from 'next-intl'

const FOOTER_GROUPS = [
  {
    key: 'buy',
    items: [
      'Consumer Electronics',
      'Health & Medicine',
      'Tools & Hardware',
      'Furniture',
      'Motorcycle',
    ],
  },
  {
    key: 'sell',
    items: [
      'Manufacturing & Processing Machinery',
      'Solar & Renewable Energy',
      '3C Electronics',
      'Daily Use',
    ],
  },
  {
    key: 'support',
    items: ['Help Center', 'Contact Us', 'Report Abuse', 'Submit a Complaint'],
  },
  {
    key: 'about',
    items: ['About Viet Agri', 'Terms of Use', 'Privacy Policy', 'Intellectual Property'],
  },
]

export function SiteFooter() {
  const t = useTranslations('footer')

  return (
    <footer className="border-border bg-surface border-t" role="contentinfo">
      <div className="storefront-container py-8">
        <nav className="grid grid-cols-2 gap-6 sm:grid-cols-4" aria-label={t('footerNavigation')}>
          {FOOTER_GROUPS.map((group) => (
            <div key={group.key}>
              <h3 className="text-foreground mb-3 text-sm font-semibold">
                {t(`${group.key}Title`)}
              </h3>
              <ul className="space-y-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-subdued-text hover:text-brand text-sm transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-border mt-8 border-t pt-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <p className="text-subdued-text text-xs">
              &copy; {new Date().getFullYear()} Viet Agri. {t('allRightsReserved')}
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-subdued-text hover:text-brand text-xs transition-colors">
                {t('privacy')}
              </a>
              <a href="#" className="text-subdued-text hover:text-brand text-xs transition-colors">
                {t('terms')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
