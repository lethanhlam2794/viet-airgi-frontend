import { describe, it, expect } from 'vitest'
import { homeBannerConfig } from '@/components/features/home-page/data/home-banner-config'

describe('homeBannerConfig', () => {
  it('has a local path inside the project', () => {
    expect(homeBannerConfig.localPath).toBe('/images/home/banners/hero-12-12.png')
  })

  it('records the original source URL', () => {
    expect(homeBannerConfig.sourceUrl).toContain('vdone.greensoftware.asia')
  })

  it('reflects the native dimensions 1248 × 401', () => {
    expect(homeBannerConfig.nativeWidth).toBe(1248)
    expect(homeBannerConfig.nativeHeight).toBe(401)
  })

  it('uses "#" as the CTA destination', () => {
    expect(homeBannerConfig.ctaHref).toBe('#')
  })

  it('provides an alt text key', () => {
    expect(homeBannerConfig.altKey).toBeTruthy()
    expect(typeof homeBannerConfig.altKey).toBe('string')
  })

  it('defines a numeric focal position', () => {
    expect(homeBannerConfig.focalPosition).toEqual({ x: 0.5, y: 0.5 })
  })
})
