import { z } from 'zod'

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_CDN_URL: z.string().url(),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

function validatePublicEnv(): PublicEnv {
  const raw = {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_CDN_URL: process.env.NEXT_PUBLIC_CDN_URL,
  }

  const result = publicEnvSchema.safeParse(raw)
  if (!result.success) {
    throw new Error(`Invalid public environment variables: ${result.error.message}`)
  }

  return result.data
}

export const publicEnv = validatePublicEnv()
