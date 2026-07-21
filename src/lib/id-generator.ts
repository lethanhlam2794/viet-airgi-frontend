export function createId(prefix: string, randomLength: number = 8): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 2 + randomLength)}`
}
