export const PLACEHOLDER_TONES = [
  'easy-sourcing',
  'secured-trading',
  'solution-industry',
  'solution-awards',
  'solution-customize',
  'solution-expo',
  'tradeshow-featured',
  'tradeshow-green',
  'tradeshow-purple',
  'tradeshow-orange',
  'product-thumb',
] as const

export type PlaceholderTone = (typeof PLACEHOLDER_TONES)[number]

export const PLACEHOLDER_PALETTE: Record<
  PlaceholderTone,
  { background: string; foreground: string }
> = {
  'easy-sourcing': { background: 'e4e7eb', foreground: '475569' },
  'secured-trading': { background: 'ef1746', foreground: 'ffffff' },
  'solution-industry': { background: '64748b', foreground: 'ffffff' },
  'solution-awards': { background: '7c6f64', foreground: 'ffffff' },
  'solution-customize': { background: '64748b', foreground: 'ffffff' },
  'solution-expo': { background: '7f1d1d', foreground: 'ffffff' },
  'tradeshow-featured': { background: '3b0a91', foreground: 'ffffff' },
  'tradeshow-green': { background: '16a34a', foreground: 'ffffff' },
  'tradeshow-purple': { background: '7e22ce', foreground: 'ffffff' },
  'tradeshow-orange': { background: 'ea580c', foreground: 'ffffff' },
  'product-thumb': { background: 'f1f5f9', foreground: '475569' },
}
