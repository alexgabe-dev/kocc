import {
  createContext,
  createEffect,
  onCleanup,
  onMount,
  useContext,
  type ParentProps,
} from 'solid-js'
import { createStore } from 'solid-js/store'
import { env } from '@/lib/env'
import { fetchProfile } from '@/features/onboarding/onboarding.service'
import { onboardingStep } from './auth.utils'
import { authMock } from './auth.mock'
import { authService } from './auth.service'
import type { AuthService, AuthSnapshot } from './auth.types'
const service: AuthService =
  import.meta.env.DEV && env.VITE_ENABLE_AUTH_MOCKS ? authMock : authService
type AuthContextValue = {
  state: AuthSnapshot
  refresh: () => Promise<void>
  signOut: () => Promise<void>
  setProfile: (profile: AuthSnapshot['profile']) => void
}
const AuthContext = createContext<AuthContextValue>()
export function AuthProvider(props: ParentProps) {
  const [state, setState] = createStore<AuthSnapshot>({
    user: null,
    profile: null,
    status: 'initializing',
    error: null,
  })
  const load = async () => {
    try {
      const user = await service.getSession()
      if (!user) {
        setState({ user: null, profile: null, status: 'unauthenticated', error: null })
        return
      }
      const profile = await fetchProfile(user.id)
      const step = onboardingStep(profile)
      setState({
        user,
        profile,
        status:
          step === 'ready'
            ? 'ready'
            : step === 'age' || step === 'profile' || step === 'group'
              ? 'onboarding_required'
              : 'authenticated',
        error: null,
      })
    } catch {
      setState('status', 'error')
      setState('error', 'Nem sikerült visszaállítani a bejelentkezést.')
    }
  }
  onMount(() => {
    void load()
    const unsubscribe = service.onAuthStateChange(() => void load())
    onCleanup(unsubscribe)
  })
  createEffect(() => {
    if (state.status === 'authenticated') void load()
  })
  return (
    <AuthContext.Provider
      value={{
        state,
        refresh: load,
        signOut: async () => {
          await service.signOut()
          setState({ user: null, profile: null, status: 'unauthenticated', error: null })
        },
        setProfile: (profile) => setState('profile', profile),
      }}
    >
      {props.children}
    </AuthContext.Provider>
  )
}
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('AuthProvider is missing.')
  return context
}
export const activeAuthService = service
