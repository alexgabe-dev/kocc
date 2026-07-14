import type { AuthChangeEvent } from '@supabase/supabase-js'
import { appUrl } from '@/lib/env'
import { supabase } from '@/services/supabase'
import { authErrorMessage } from './auth.errors'
import type { AuthResult, AuthService, AuthUser } from './auth.types'

const toUser = (user: { id: string; email?: string } | null): AuthUser | null =>
  user?.email ? { id: user.id, email: user.email } : null
const unavailable = (): AuthResult => ({
  error: 'A bejelentkezés jelenleg nem érhető el. Ellenőrizd az alkalmazás beállításait.',
})
const result = (error: Error | null): AuthResult =>
  error ? { error: authErrorMessage(error) } : {}
const callbackUrl = `${appUrl}/auth/callback`
export const authService: AuthService = {
  async getSession() {
    if (!supabase) return null
    const { data } = await supabase.auth.getSession()
    return toUser(data.session?.user ?? null)
  },
  onAuthStateChange(callback) {
    if (!supabase) return () => undefined
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session) =>
      callback(toUser(session?.user ?? null)),
    )
    return () => subscription.unsubscribe()
  },
  async signInWithPassword(email, password) {
    if (!supabase) return unavailable()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return result(error)
  },
  async signUp(email, password) {
    if (!supabase) return unavailable()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: callbackUrl },
    })
    return error ? result(error) : { requiresEmailConfirmation: !data.session }
  },
  async sendMagicLink(email) {
    if (!supabase) return unavailable()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl },
    })
    return result(error)
  },
  async signInWithOAuth(provider) {
    if (!supabase) return unavailable()
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: callbackUrl },
    })
    return result(error)
  },
  async resetPassword(email) {
    if (!supabase) return unavailable()
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callbackUrl })
    return result(error)
  },
  async exchangeCode(code) {
    if (!supabase) return unavailable()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    return result(error)
  },
  async signOut() {
    if (supabase) await supabase.auth.signOut()
  },
}
