import { Navigate, Route, useLocation, useNavigate } from '@solidjs/router'
import { For, lazy, Show } from 'solid-js'
import {
  AuthenticatedOnly,
  OnboardingOnly,
  ProtectedOnly,
  PublicOnly,
} from '@/features/auth/auth.guards'
import { useAuth } from '@/features/auth/auth.store'
import { BottomNavigation, navigationItems, SafeArea } from '@/shared/ui'
import styles from './App.module.css'
const SplashScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.SplashScreen })),
)
const WelcomeScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.WelcomeScreen })),
)
const LoginScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.LoginScreen })),
)
const RegisterScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.RegisterScreen })),
)
const ResetPasswordScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.ResetPasswordScreen })),
)
const AuthCallbackScreen = lazy(() =>
  import('@/features/auth/AuthScreens').then((module) => ({ default: module.AuthCallbackScreen })),
)
const AgeScreen = lazy(() =>
  import('@/features/onboarding/OnboardingScreens').then((module) => ({
    default: module.AgeScreen,
  })),
)
const ProfileScreen = lazy(() =>
  import('@/features/onboarding/OnboardingScreens').then((module) => ({
    default: module.ProfileScreen,
  })),
)
const GroupScreen = lazy(() =>
  import('@/features/onboarding/OnboardingScreens').then((module) => ({
    default: module.GroupScreen,
  })),
)
const NotificationScreen = lazy(() =>
  import('@/features/onboarding/OnboardingScreens').then((module) => ({
    default: module.NotificationScreen,
  })),
)
const JoinLinkScreen = lazy(() =>
  import('@/features/onboarding/OnboardingScreens').then((module) => ({
    default: module.JoinLinkScreen,
  })),
)
function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const active = () =>
    navigationItems.find((item) => location.pathname.endsWith(`/${item.id}`))?.id ?? 'home'
  return (
    <SafeArea class={styles.app}>
      <main class={styles.tabHost}>
        <For each={navigationItems}>
          {(tab) => <section class={styles.tabPanel} aria-label={tab.label} />}
        </For>
      </main>
      <BottomNavigation
        items={navigationItems}
        activeId={active()}
        onChange={(id) => navigate(`/app/${id}`)}
      />
    </SafeArea>
  )
}
function Root() {
  const { state } = useAuth()
  return (
    <Show when={state.status !== 'initializing'} fallback={<SplashScreen />}>
      <>
        <Route
          path="/welcome"
          component={() => (
            <PublicOnly>
              <WelcomeScreen />
            </PublicOnly>
          )}
        />
        <Route
          path="/login"
          component={() => (
            <PublicOnly>
              <LoginScreen />
            </PublicOnly>
          )}
        />
        <Route
          path="/register"
          component={() => (
            <PublicOnly>
              <RegisterScreen />
            </PublicOnly>
          )}
        />
        <Route
          path="/reset-password"
          component={() => (
            <PublicOnly>
              <ResetPasswordScreen />
            </PublicOnly>
          )}
        />
        <Route path="/auth/callback" component={AuthCallbackScreen} />
        <Route
          path="/onboarding/age"
          component={() => (
            <OnboardingOnly>
              <AgeScreen />
            </OnboardingOnly>
          )}
        />
        <Route
          path="/onboarding/profile"
          component={() => (
            <OnboardingOnly>
              <ProfileScreen />
            </OnboardingOnly>
          )}
        />
        <Route
          path="/onboarding/group"
          component={() => (
            <OnboardingOnly>
              <GroupScreen />
            </OnboardingOnly>
          )}
        />
        <Route
          path="/onboarding/notifications"
          component={() => (
            <AuthenticatedOnly>
              <NotificationScreen />
            </AuthenticatedOnly>
          )}
        />
        <Route path="/join/:code" component={JoinLinkScreen} />
        <Route
          path="/app/*"
          component={() => (
            <ProtectedOnly>
              <AppShell />
            </ProtectedOnly>
          )}
        />
        <Route path="*" component={() => <Navigate href="/welcome" />} />
      </>
    </Show>
  )
}
export function App() {
  return <Root />
}
