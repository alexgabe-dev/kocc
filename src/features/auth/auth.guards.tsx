import { Navigate, useLocation } from '@solidjs/router'
import { Show, type ParentProps } from 'solid-js'
import { LoadingSpinner } from '@/shared/ui'
import { useAuth } from './auth.store'
import { onboardingStep } from './auth.utils'
const Loading = () => (
  <div style={{ display: 'grid', 'min-height': '100dvh', 'place-items': 'center' }}>
    <LoadingSpinner label="Betöltés" />
  </div>
)
export function PublicOnly(props: ParentProps) {
  const { state } = useAuth()
  return (
    <Show when={state.status !== 'initializing'} fallback={<Loading />}>
      {state.user ? (
        <Navigate
          href={
            onboardingStep(state.profile) === 'ready'
              ? '/app/home'
              : `/onboarding/${onboardingStep(state.profile)}`
          }
        />
      ) : (
        props.children
      )}
    </Show>
  )
}
export function OnboardingOnly(props: ParentProps) {
  const { state } = useAuth()
  const location = useLocation()
  const step = () => onboardingStep(state.profile)
  return (
    <Show when={state.status !== 'initializing'} fallback={<Loading />}>
      {!state.user ? (
        <Navigate href={`/login?next=${encodeURIComponent(location.pathname)}`} />
      ) : step() === 'ready' ? (
        <Navigate href="/app/home" />
      ) : location.pathname !== `/onboarding/${step()}` ? (
        <Navigate href={`/onboarding/${step()}`} />
      ) : (
        props.children
      )}
    </Show>
  )
}
export function ProtectedOnly(props: ParentProps) {
  const { state } = useAuth()
  return (
    <Show when={state.status !== 'initializing'} fallback={<Loading />}>
      {!state.user ? (
        <Navigate href="/welcome" />
      ) : onboardingStep(state.profile) !== 'ready' ? (
        <Navigate href={`/onboarding/${onboardingStep(state.profile)}`} />
      ) : (
        props.children
      )}
    </Show>
  )
}
export function AuthenticatedOnly(props: ParentProps) {
  const { state } = useAuth()
  return (
    <Show when={state.status !== 'initializing'} fallback={<Loading />}>
      {!state.user ? <Navigate href="/welcome" /> : props.children}
    </Show>
  )
}
