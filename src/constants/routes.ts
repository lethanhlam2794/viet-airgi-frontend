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
  PRODUCT_DETAIL: (slug: string) => `/products/${slug}`,
} as const

export function getProductDetailHref(locale: string, slug: string): string {
  return `/${locale}/products/${slug}`
}
