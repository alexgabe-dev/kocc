import { A, useNavigate, useParams } from '@solidjs/router'
import { createSignal, onMount, Show } from 'solid-js'
import { ImagePlus, LogOut, Users } from 'lucide-solid'
import { Button, Card, Input, ProgressBar, Textarea } from '@/shared/ui'
import { useAuth } from '@/features/auth/auth.store'
import {
  groupSchema,
  inviteCodeSchema,
  normalizeUsername,
  profileSchema,
} from '@/features/auth/auth.utils'
import { db } from '@/sync/database'
import {
  checkUsername,
  confirmAge,
  createGroup,
  joinGroup,
  saveProfile,
} from './onboarding.service'
import styles from './onboarding.module.css'
function Frame(props: { step: number; title: string; description: string; children: unknown }) {
  return (
    <main class={styles.frame}>
      <header>
        <A href="/welcome" class={styles.logo}>
          Kocc
        </A>
        <ProgressBar value={props.step * 25} label={`${props.step}. lépés a 4-ből`} />
      </header>
      <section>
        <h1>{props.title}</h1>
        <p>{props.description}</p>
        {props.children as never}
      </section>
    </main>
  )
}
export function AgeScreen() {
  const navigate = useNavigate()
  const { state, setProfile, signOut } = useAuth()
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const yes = async () => {
    if (!state.user) return
    setLoading(true)
    try {
      const profile = await confirmAge(state.user.id)
      setProfile(profile)
      navigate('/onboarding/profile')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nem sikerült menteni.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <Frame
      step={1}
      title="Elmúltál 18 éves?"
      description="A Kocc kizárólag nagykorú felhasználók számára készült."
    >
      <div class={styles.actions}>
        <Button loading={loading()} onClick={yes}>
          Igen, elmúltam 18
        </Button>
        <Card>
          <p>Ha még nem vagy 18 éves, a Kocc nem használható.</p>
          <Button variant="ghost" onClick={() => void signOut()}>
            <LogOut size={18} /> Kijelentkezés
          </Button>
        </Card>
        <Show when={error()}>
          <p class={styles.error}>{error()}</p>
        </Show>
      </div>
    </Frame>
  )
}
export function ProfileScreen() {
  const navigate = useNavigate()
  const { state, setProfile } = useAuth()
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const [usernameState, setUsernameState] = createSignal<
    'idle' | 'checking' | 'available' | 'taken' | 'invalid'
  >('idle')
  const [avatar, setAvatar] = createSignal<File>()
  let timer: number | undefined
  onMount(() => {
    void db.onboardingDraft.get('current').then((draft) => {
      const form = document.querySelector<HTMLFormElement>('#profile-form')
      if (form && draft?.profile) {
        form.displayName.value = draft.profile.displayName ?? ''
        form.username.value = draft.profile.username ?? ''
        form.bio.value = draft.profile.bio ?? ''
      }
    })
  })
  const verify = (value: string) => {
    window.clearTimeout(timer)
    const username = normalizeUsername(value)
    if (username.length < 3) {
      setUsernameState('invalid')
      return
    }
    setUsernameState('checking')
    timer = window.setTimeout(async () => {
      try {
        setUsernameState((await checkUsername(username)) ? 'available' : 'taken')
      } catch {
        setUsernameState('idle')
      }
    }, 350)
  }
  const submit = async (e: SubmitEvent) => {
    e.preventDefault()
    if (!state.user) return
    const form = new FormData(e.currentTarget as HTMLFormElement)
    const parsed = profileSchema.safeParse({
      displayName: form.get('displayName'),
      username: normalizeUsername(String(form.get('username') ?? '')),
      bio: form.get('bio'),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0].message)
      return
    }
    if (usernameState() === 'taken') {
      setError('Ez a felhasználónév már foglalt.')
      return
    }
    setLoading(true)
    try {
      const profile = await saveProfile(state.user.id, { ...parsed.data, avatarFile: avatar() })
      setProfile(profile)
      await db.onboardingDraft.update('current', { profile: undefined, updatedAt: Date.now() })
      navigate('/onboarding/group')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nem sikerült menteni.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <Frame
      step={2}
      title="Legyen saját profilod"
      description="Így találnak majd meg a társaságodban."
    >
      <form id="profile-form" class={styles.form} onSubmit={submit}>
        <label class={styles.avatarPicker}>
          <input
            type="file"
            accept="image/webp,image/avif,image/jpeg,image/png"
            onChange={(e) => setAvatar(e.currentTarget.files?.[0])}
          />
          <ImagePlus size={20} />
          <span>{avatar()?.name ?? 'Avatar kiválasztása'}</span>
        </label>
        <Input
          name="displayName"
          label="Megjelenített név"
          autocomplete="name"
          onInput={(e) =>
            void db.onboardingDraft.put({
              id: 'current',
              profile: { displayName: e.currentTarget.value },
              updatedAt: Date.now(),
            })
          }
        />
        <Input
          name="username"
          label="Felhasználónév"
          autocomplete="username"
          onInput={(e) => verify(e.currentTarget.value)}
        />
        <small class={usernameState() === 'available' ? styles.available : styles.hint}>
          {usernameState() === 'checking'
            ? 'Ellenőrzés…'
            : usernameState() === 'available'
              ? 'A felhasználónév elérhető.'
              : usernameState() === 'taken'
                ? 'Ez a név foglalt.'
                : 'Kisbetű, szám és aláhúzás.'}
        </small>
        <Textarea name="bio" label="Bemutatkozás (opcionális)" maxlength="160" />
        <Show when={error()}>
          <p class={styles.error}>{error()}</p>
        </Show>
        <Button type="submit" loading={loading()}>
          Folytatás
        </Button>
      </form>
    </Frame>
  )
}
export function GroupScreen() {
  const navigate = useNavigate()
  const { state, refresh } = useAuth()
  const [mode, setMode] = createSignal<'choose' | 'create' | 'join'>('choose')
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const [invite, setInvite] = createSignal('')
  onMount(() => {
    const savedInvite = window.sessionStorage.getItem('kocc:invite')
    if (savedInvite) {
      setInvite(savedInvite)
      setMode('join')
    }
  })
  const finish = async (e: SubmitEvent) => {
    e.preventDefault()
    if (!state.user) return
    const data = new FormData(e.currentTarget as HTMLFormElement)
    setError()
    setLoading(true)
    try {
      if (mode() === 'create') {
        const parsed = groupSchema.safeParse({
          name: data.get('name'),
          description: data.get('description'),
          goal: data.get('goal') || 1000000,
        })
        if (!parsed.success) throw new Error(parsed.error.issues[0].message)
        await createGroup(state.user.id, parsed.data)
      } else {
        const parsed = inviteCodeSchema.safeParse(String(data.get('code') ?? ''))
        if (!parsed.success) throw new Error(parsed.error.issues[0].message)
        await joinGroup(state.user.id, parsed.data)
        window.sessionStorage.removeItem('kocc:invite')
      }
      await refresh()
      navigate('/onboarding/notifications')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nem sikerült csatlakozni.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <Frame
      step={3}
      title="Kivel koccintasz?"
      description="Hozz létre egy társaságot, vagy csatlakozz a meghívóddal."
    >
      <Show when={mode() === 'choose'}>
        <div class={styles.choice}>
          <Card interactive onClick={() => setMode('create')}>
            <Users size={24} />
            <h2>Létrehozok egy társaságot</h2>
            <p>Te leszel a tulajdonos, és meghívhatod a többieket.</p>
          </Card>
          <Card interactive onClick={() => setMode('join')}>
            <h2>Meghívóval csatlakozom</h2>
            <p>Írd be a hatjegyű kódot vagy nyisd meg a meghívólinket.</p>
          </Card>
        </div>
      </Show>
      <Show when={mode() === 'create'}>
        <form class={styles.form} onSubmit={finish}>
          <Input name="name" label="Társaság neve" />
          <Input name="goal" label="Célérték" type="number" value="1000000" />
          <Textarea name="description" label="Rövid leírás (opcionális)" />
          <Show when={error()}>
            <p class={styles.error}>{error()}</p>
          </Show>
          <Button loading={loading()}>Társaság létrehozása</Button>
        </form>
      </Show>
      <Show when={mode() === 'join'}>
        <form class={styles.form} onSubmit={finish}>
          <Input
            name="code"
            label="Meghívókód"
            value={invite()}
            maxlength="6"
            autocapitalize="characters"
          />
          <Show when={error()}>
            <p class={styles.error}>{error()}</p>
          </Show>
          <Button loading={loading()}>Csatlakozás</Button>
        </form>
      </Show>
    </Frame>
  )
}
export function NotificationScreen() {
  const navigate = useNavigate()
  const [loading, setLoading] = createSignal(false)
  const continueToApp = (enabled: boolean) => {
    window.localStorage.setItem('kocc:notification-preference', enabled ? 'enabled' : 'declined')
    navigate('/app/home')
  }
  const request = async () => {
    setLoading(true)
    try {
      if ('Notification' in window) await Notification.requestPermission()
    } finally {
      setLoading(false)
      continueToApp(true)
    }
  }
  return (
    <Frame
      step={4}
      title="Szóljunk, ha történik valami?"
      description="Értesítést kaphatsz új bejegyzésekről, chatüzenetekről és mérföldkövekről."
    >
      <div class={styles.actions}>
        <Button loading={loading()} onClick={request}>
          Értesítések bekapcsolása
        </Button>
        <Button variant="ghost" onClick={() => continueToApp(false)}>
          Most nem
        </Button>
      </div>
    </Frame>
  )
}
export function JoinLinkScreen() {
  const params = useParams()
  const navigate = useNavigate()
  onMount(() => {
    if (typeof params.code === 'string')
      window.sessionStorage.setItem('kocc:invite', params.code.toUpperCase())
    navigate('/register', { replace: true })
  })
  return <div />
}
