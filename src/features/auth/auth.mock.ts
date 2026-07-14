import type { AuthService, AuthUser } from './auth.types'
let current: AuthUser | null = null
const listeners = new Set<(user: AuthUser | null) => void>()
const notify = () => listeners.forEach((listener) => listener(current))
const makeUser = (email: string) => ({ id: '00000000-0000-4000-8000-000000000001', email })
export const authMock: AuthService = {
  getSession: async () => current,
  onAuthStateChange: (callback) => {
    listeners.add(callback)
    return () => listeners.delete(callback)
  },
  signInWithPassword: async (email) => {
    current = makeUser(email)
    notify()
    return {}
  },
  signUp: async (email) => {
    current = makeUser(email)
    notify()
    return {}
  },
  sendMagicLink: async () => ({}),
  signInWithOAuth: async () => ({}),
  resetPassword: async () => ({}),
  exchangeCode: async () => ({}),
  signOut: async () => {
    current = null
    notify()
  },
}
