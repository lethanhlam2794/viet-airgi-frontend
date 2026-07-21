export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  GENRES: '/genres',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ACCOUNT: '/account',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_CODE: '/verify-code',
} as const

export const SUPPORTED_LOCALES = ['vi'] as const
export type SupportedLocale = typeof SUPPORTED_LOCALES[number]

export function isValidLocale(locale: string): locale is SupportedLocale {
  return SUPPORTED_LOCALES.includes(locale as SupportedLocale)
}

export function getGenresHref(locale: string): string {
  const normLocale = isValidLocale(locale) ? locale : 'vi'
  return `/${normLocale}/genres`
}

export function getCategoryProductsHref(locale: string, categoryId: string): string {
  const normLocale = isValidLocale(locale) ? locale : 'vi'
  const params = new URLSearchParams()
  params.set('category', categoryId)
  return `/${normLocale}/products?${params.toString()}`
}

export function getGenreProductsHref(locale: string, genreId: string): string {
  const normLocale = isValidLocale(locale) ? locale : 'vi'
  const params = new URLSearchParams()
  params.set('genre', genreId)
  return `/${normLocale}/products?${params.toString()}`
}

export function getProductDetailHref(locale: string, slug: string): string {
  const normLocale = isValidLocale(locale) ? locale : 'vi'
  if (!slug || typeof slug !== 'string' || slug.includes('.') || slug.includes('/') || slug.includes('\\') || slug.includes('..')) {
    throw new Error(`Invalid product slug: ${slug}`)
  }
  return `/${normLocale}/products/${encodeURIComponent(slug)}`
}

