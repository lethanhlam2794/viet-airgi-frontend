import type { LocalizedHomeText } from '@/components/features/home-page/types/home-page'

export interface NavigableGenre {
  id: string
  categoryId: string
  slug: string
  name: LocalizedHomeText
  href: string
  isActive: boolean
}

export interface NavigableCategory {
  id: string
  slug: string
  icon: string
  name: LocalizedHomeText
  description: LocalizedHomeText
  href: string
  isActive: boolean
  sortOrder: number
  genres: NavigableGenre[]
}

export interface StorefrontNavigationTree {
  allCategoriesHref: string
  categories: NavigableCategory[]
}
