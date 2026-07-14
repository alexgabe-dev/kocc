import { A, useNavigate, useSearchParams } from '@solidjs/router'
import { createSignal, onMount, Show } from 'solid-js'
import { Apple, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-solid'
import { env } from '@/lib/env'
import { Button, IconButton, Input, Stack } from '@/shared/ui'
import { activeAuthService } from './auth.store'
import { emailSchema, loginSchema, registerSchema } from './auth.utils'
import styles from './auth.module.css'
function AuthFrame(props: {
  eyebrow?: string
  title: string
  description?: string
  children: unknown
}) {
  return (
    <main class={styles.frame}>
      <div class={styles.brand}>Kocc</div>
      <section class={styles.card}>
        <span class={styles.eyebrow}>{props.eyebrow}</span>
        <h1>{props.title}</h1>
        {props.description && <p>{props.description}</p>}
        {props.children as never}
      </section>
    </main>
  )
}
function ProviderButton(props: { provider: 'google' | 'apple'; label: string }) {
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const continueWithProvider = async () => {
    setLoading(true)
    const result = await activeAuthService.signInWithOAuth(props.provider)
    setLoading(false)
    setError(result.error)
  }
  return (
    <Show
      when={
        props.provider === 'google' ? env.VITE_GOOGLE_AUTH_ENABLED : env.VITE_APPLE_AUTH_ENABLED
      }
    >
      <Button variant="secondary" loading={loading()} onClick={() => void continueWithProvider()}>
        {props.provider === 'apple' ? <Apple size={18} /> : <span class={styles.google}>G</span>}
        {props.label}
      </Button>
      <Show when={error()}>
        <p class={styles.error}>{error()}</p>
      </Show>
    </Show>
  )
}
export function SplashScreen() {
  return (
    <main class={styles.splash}>
      <div>
        <strong>Kocc</strong>
        <span>
          Egy társaság.
          <br />
          Egymillió sör.
        </span>
      </div>
    </main>
  )
}
export function WelcomeScreen() {
  return (
    <AuthFrame title="Kocc" description="Koccints. Számolj. Dumálj.">
      <Stack gap="sm">
        <A href="/register">
          <Button>Csatlakozom</Button>
        </A>
        <A href="/login">
          <Button variant="secondary">Már van fiókom</Button>
        </A>
      </Stack>
    </AuthFrame>
  )
}
export function LoginScreen() {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = createSignal(false)
  const [magic, setMagic] = createSignal(false)
  const [loading, setLoading] = createSignal(false)
  const [message, setMessage] = createSignal<string>()
  const [error, setError] = createSignal<string>()
  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    setError()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    const email = String(data.get('email') ?? '')
    if (magic()) {
      const valid = emailSchema.safeParse(email)
      if (!valid.success) {
        setError(valid.error.issues[0].message)
        return
      }
      setLoading(true)
      const result = await activeAuthService.sendMagicLink(email)
      setLoading(false)
      if (result.error) setError(result.error)
      else setMessage('Elküldtük a belépési linket az email címedre.')
      return
    }
    const valid = loginSchema.safeParse({ email, password: data.get('password') })
    if (!valid.success) {
      setError(valid.error.issues[0].message)
      return
    }
    setLoading(true)
    const result = await activeAuthService.signInWithPassword(valid.data.email, valid.data.password)
    setLoading(false)
    if (result.error) setError(result.error)
    else navigate('/onboarding/age')
  }
  return (
    <AuthFrame
      eyebrow="Belépés"
      title={magic() ? 'Magic link' : 'Üdv újra'}
      description={
        magic()
          ? 'Jelszó nélkül, emailben küldött linkkel léphetsz be.'
          : 'Lépj be, hogy folytathasd a társaságoddal.'
      }
    >
      <form class={styles.form} onSubmit={submit}>
        <Input name="email" type="email" label="Email cím" autocomplete="email" inputmode="email" />
        <Show when={!magic()}>
          <div class={styles.password}>
            <Input
              name="password"
              type={passwordVisible() ? 'text' : 'password'}
              label="Jelszó"
              autocomplete="current-password"
            />
            <IconButton
              label="Jelszó megjelenítése"
              onClick={() => setPasswordVisible(!passwordVisible())}
            >
              {passwordVisible() ? <EyeOff size={18} /> : <Eye size={18} />}
            </IconButton>
          </div>
        </Show>
        <div class={styles.links}>
          <button type="button" onClick={() => setMagic(!magic())}>
            {magic() ? 'Belépés jelszóval' : 'Magic link használata'}
          </button>
          <Show when={!magic()}>
            <A href="/reset-password">Elfelejtett jelszó</A>
          </Show>
        </div>
        <Show when={error()}>
          <p class={styles.error}>{error()}</p>
        </Show>
        <Show when={message()}>
          <p class={styles.success}>{message()}</p>
        </Show>
        <Button type="submit" loading={loading()}>
          {magic() ? 'Link küldése' : 'Belépés'}
        </Button>
        <ProviderButton provider="google" label="Folytatás Google-lel" />
        <ProviderButton provider="apple" label="Folytatás Apple-lel" />
        <p class={styles.footer}>
          Nincs fiókod? <A href="/register">Regisztrálok</A>
        </p>
      </form>
    </AuthFrame>
  )
}
export function RegisterScreen() {
  const navigate = useNavigate()
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const [confirmed, setConfirmed] = createSignal(false)
  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    setError()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    const valid = registerSchema.safeParse({
      email: data.get('email'),
      password: data.get('password'),
      confirmPassword: data.get('confirmPassword'),
    })
    if (!valid.success) {
      setError(valid.error.issues[0].message)
      return
    }
    setLoading(true)
    const result = await activeAuthService.signUp(valid.data.email, valid.data.password)
    setLoading(false)
    if (result.error) setError(result.error)
    else if (result.requiresEmailConfirmation) setConfirmed(true)
    else navigate('/onboarding/age')
  }
  return (
    <AuthFrame
      eyebrow="Regisztráció"
      title="Kezdjük el"
      description="Pár lépés, és készen is vagy."
    >
      <Show
        when={!confirmed()}
        fallback={
          <div class={styles.confirm}>
            <CheckCircle2 size={44} />
            <h2>Nézd meg az emailed</h2>
            <p>Küldtünk egy megerősítő linket. A megnyitás után automatikusan folytatjuk.</p>
          </div>
        }
      >
        <form class={styles.form} onSubmit={submit}>
          <Input name="email" type="email" label="Email cím" autocomplete="email" />
          <Input name="password" type="password" label="Jelszó" autocomplete="new-password" />
          <Input
            name="confirmPassword"
            type="password"
            label="Jelszó újra"
            autocomplete="new-password"
          />
          <Show when={error()}>
            <p class={styles.error}>{error()}</p>
          </Show>
          <Button type="submit" loading={loading()}>
            Fiók létrehozása
          </Button>
          <p class={styles.footer}>
            Van már fiókod? <A href="/login">Belépek</A>
          </p>
        </form>
      </Show>
    </AuthFrame>
  )
}
export function ResetPasswordScreen() {
  const [loading, setLoading] = createSignal(false)
  const [message, setMessage] = createSignal<string>()
  const [error, setError] = createSignal<string>()
  const submit = async (e: SubmitEvent) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget as HTMLFormElement).get('email') ?? '')
    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      setError(parsed.error.issues[0].message)
      return
    }
    setLoading(true)
    const result = await activeAuthService.resetPassword(email)
    setLoading(false)
    if (result.error) setError(result.error)
    else setMessage('Elküldtük a jelszó-visszaállító linket.')
  }
  return (
    <AuthFrame eyebrow="Jelszó visszaállítása" title="Segítünk belépni">
      <form class={styles.form} onSubmit={submit}>
        <Input name="email" type="email" label="Email cím" />
        <Show when={error()}>
          <p class={styles.error}>{error()}</p>
        </Show>
        <Show when={message()}>
          <p class={styles.success}>{message()}</p>
        </Show>
        <Button loading={loading()}>Link küldése</Button>
        <A class={styles.back} href="/login">
          <ArrowLeft size={16} /> Vissza a belépéshez
        </A>
      </form>
    </AuthFrame>
  )
}
export function AuthCallbackScreen() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = createSignal<string>()
  onMount(
    () =>
      void (async () => {
        const code = params.code
        if (typeof code !== 'string') {
          setError('A link érvénytelen vagy hiányos.')
          return
        }
        const result = await activeAuthService.exchangeCode(code)
        if (result.error) {
          setError(result.error)
          return
        }
        navigate('/onboarding/age', { replace: true })
      })(),
  )
  return (
    <AuthFrame title="Beléptetünk">
      <Show
        when={error()}
        fallback={<p class={styles.success}>Biztonságosan bejelentkeztetünk…</p>}
      >
        <p class={styles.error}>{error()}</p>
        <A href="/login">Újra próbálom</A>
      </Show>
    </AuthFrame>
  )
}
