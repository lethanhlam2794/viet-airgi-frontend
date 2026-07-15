import { z } from 'zod'

export const exampleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  quantity: z.number().int().positive(),
})

export type ExampleFormValues = z.infer<typeof exampleSchema>
