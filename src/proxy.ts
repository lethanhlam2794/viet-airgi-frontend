import createMiddleware from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'
import { routing } from './i18n/routing'
import { normalizeVietnameseCanonicalUrl } from './i18n/canonical-url'

const intlMiddleware = createMiddleware(routing)

export default function middleware(request: NextRequest) {
  const canonical = normalizeVietnameseCanonicalUrl(request.nextUrl.clone(), request.method)
  if (canonical !== null) {
    return NextResponse.redirect(new URL(canonical, request.url), 307)
  }
  return intlMiddleware(request)
}

export const config = {
  matcher: [
    '/',
    '/((?!_next|_vercel|api|[^?]*\\.(?:ico|png|jpg|jpeg|gif|svg|webp|avif|woff2?|ttf|eot|css|js|json|xml|txt|map|pdf|zip|gz|tar|webmanifest|mp4|webm)).*)',
  ],
}
