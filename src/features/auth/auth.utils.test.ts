import { describe, expect, it } from 'vitest'
import {
  inviteCodeSchema,
  normalizeUsername,
  onboardingStep,
  parseInviteCode,
  registerSchema,
} from './auth.utils'
describe('auth validation', () => {
  it('validates matching passwords', () =>
    expect(
      registerSchema.safeParse({
        email: 'a@b.hu',
        password: '12345678',
        confirmPassword: '12345678',
      }).success,
    ).toBe(true))
  it('normalizes user names', () => expect(normalizeUsername('Árvíz_Tűrő!')).toBe('arviz_turo'))
  it('parses direct invite links', () =>
    expect(parseInviteCode('https://kocc.app/join/ABC123').data).toBe('ABC123'))
  it('rejects invalid invite codes', () =>
    expect(inviteCodeSchema.safeParse('bad').success).toBe(false))
  it('chooses the first incomplete onboarding step', () =>
    expect(
      onboardingStep({
        id: '1',
        username: 'anna',
        displayName: 'Anna',
        avatarUrl: null,
        bio: null,
        birthConfirmedAt: null,
        onboardingCompletedAt: null,
      }),
    ).toBe('age'))
})
