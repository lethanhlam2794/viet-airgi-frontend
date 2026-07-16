export interface HomeBannerConfig {
  readonly localPath: string
  readonly sourceUrl: string
  readonly nativeWidth: number
  readonly nativeHeight: number
  readonly altKey: string
  readonly focalPosition: { x: number; y: number }
  readonly ctaHref: string
}

export const homeBannerConfig: HomeBannerConfig = {
  localPath: '/images/home/banners/hero-12-12.png',
  sourceUrl: 'https://vdone.greensoftware.asia/assets/banners/hero-12-12.png',
  nativeWidth: 1248,
  nativeHeight: 401,
  altKey: 'home.hero.bannerAlt',
  focalPosition: { x: 0.5, y: 0.5 },
  ctaHref: '#',
}
