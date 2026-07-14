import { z } from 'zod'

const boolean = z
  .enum(['true', 'false'])
  .optional()
  .transform((value) => value === 'true')
const schema = z.object({
  VITE_SUPABASE_URL: z.url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  VITE_APP_URL: z.url().optional(),
  VITE_GOOGLE_AUTH_ENABLED: boolean,
  VITE_APPLE_AUTH_ENABLED: boolean,
  VITE_ENABLE_AUTH_MOCKS: boolean,
})
export const env = schema.parse(import.meta.env)
export const appUrl = env.VITE_APP_URL ?? window.location.origin
