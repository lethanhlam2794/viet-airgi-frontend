const ASSET_EXTENSIONS = /\.(?:ico|png|jpg|jpeg|gif|svg|webp|avif|woff2?|ttf|eot|css|js|json|xml|txt|map|pdf|zip|gz|tar|webmanifest|mp4|webm)(\?.*)?$/i

const EXCLUDED_PREFIXES = ['/_next', '/_vercel', '/api']

export function normalizeVietnameseCanonicalUrl(requestUrl: URL, method: string): string | null {
  if (method !== 'GET' && method !== 'HEAD') return null

  const { pathname, search } = requestUrl

  if (ASSET_EXTENSIONS.test(pathname)) return null
  if (EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null

  if (pathname.startsWith('/vi/') || pathname === '/vi') return null

  if (pathname === '/') return '/vi'

  const segments = pathname.split('/').filter(Boolean)

  if (segments[0] === 'en' || segments[0] === 'ja') {
    segments[0] = 'vi'
    return `/${segments.join('/')}${search}`
  }

  return `/vi${pathname}${search}`
}
