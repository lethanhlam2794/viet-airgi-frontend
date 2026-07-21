'use client'

import { useState, useEffect, useCallback } from 'react'

export function useSessionStorage<T>(key: string, fallback: T | (() => T)): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return typeof fallback === 'function' ? (fallback as () => T)() : fallback
    try {
      const saved = sessionStorage.getItem(key)
      if (saved !== null) return JSON.parse(saved) as T
    } catch {}
    return typeof fallback === 'function' ? (fallback as () => T)() : fallback
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value])

  const set = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next
      return resolved
    })
  }, [])

  return [value, set]
}
