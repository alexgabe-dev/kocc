export type AuthStatus =
  'initializing' | 'authenticated' | 'unauthenticated' | 'onboarding_required' | 'ready' | 'error'
export type AuthUser = { id: string; email: string }
export type Profile = {
  id: string
  username: string | null
  displayName: string | null
  avatarUrl: string | null
  bio: string | null
  birthConfirmedAt: string | null
  onboardingCompletedAt: string | null
}
export type AuthSnapshot = {
  user: AuthUser | null
  profile: Profile | null
  status: AuthStatus
  error: string | null
}
export type AuthResult = { error?: string; requiresEmailConfirmation?: boolean }
export type AuthService = {
  getSession: () => Promise<AuthUser | null>
  onAuthStateChange: (callback: (user: AuthUser | null) => void) => () => void
  signInWithPassword: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string) => Promise<AuthResult>
  sendMagicLink: (email: string) => Promise<AuthResult>
  signInWithOAuth: (provider: 'google' | 'apple') => Promise<AuthResult>
  resetPassword: (email: string) => Promise<AuthResult>
  exchangeCode: (code: string) => Promise<AuthResult>
  signOut: () => Promise<void>
}
