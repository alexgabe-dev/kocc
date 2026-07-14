import { z } from 'zod'
import type { Profile } from './auth.types'
export const emailSchema = z.string().trim().email('Adj meg egy érvényes email címet.')
export const passwordSchema = z.string().min(8, 'A jelszó legalább 8 karakter legyen.')
export const loginSchema = z.object({ email: emailSchema, password: passwordSchema })
export const registerSchema = loginSchema
  .extend({ confirmPassword: z.string() })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: 'A két jelszó nem egyezik.',
    path: ['confirmPassword'],
  })
export const usernameSchema = z
  .string()
  .min(3, 'Legalább 3 karakter.')
  .max(20, 'Legfeljebb 20 karakter.')
  .regex(/^[a-z0-9_]+$/, 'Csak kisbetű, szám és aláhúzás használható.')
export const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'Legalább 2 karakter.').max(40, 'Legfeljebb 40 karakter.'),
  username: usernameSchema,
  bio: z.string().max(160, 'Legfeljebb 160 karakter.').optional(),
})
export const groupSchema = z.object({
  name: z.string().trim().min(2, 'Adj meg egy nevet.').max(60, 'Legfeljebb 60 karakter.'),
  description: z.string().max(160, 'Legfeljebb 160 karakter.').optional(),
  goal: z.coerce.number().int().positive().max(1_000_000_000),
})
export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, 'Hatjegyű meghívókódot adj meg.')
export const normalizeUsername = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
export const parseInviteCode = (value: string) => {
  const candidate = value.trim().split('/').filter(Boolean).pop()?.split('?')[0] ?? value.trim()
  return inviteCodeSchema.safeParse(candidate.toUpperCase())
}
export const onboardingStep = (profile: Profile | null) => {
  if (!profile?.birthConfirmedAt) return 'age'
  if (!profile.username || !profile.displayName) return 'profile'
  if (!profile.onboardingCompletedAt) return 'group'
  return 'ready' as const
}
