import { supabase } from '@/services/supabase'
import { env } from '@/lib/env'
import type { Profile } from '@/features/auth/auth.types'
import { authErrorMessage } from '@/features/auth/auth.errors'
export type ProfileInput = {
  displayName: string
  username: string
  bio?: string
  avatarFile?: File | null
}
export type GroupInput = { name: string; description?: string; goal: number }
const profileFromRow = (row: Record<string, unknown>): Profile => ({
  id: String(row.id),
  username: row.username as string | null,
  displayName: row.display_name as string | null,
  avatarUrl: row.avatar_url as string | null,
  bio: row.bio as string | null,
  birthConfirmedAt: row.birth_confirmed_at as string | null,
  onboardingCompletedAt: row.onboarding_completed_at as string | null,
})
const mockEnabled = import.meta.env.DEV && env.VITE_ENABLE_AUTH_MOCKS
const mockProfiles = new Map<string, Profile>()
const emptyProfile = (id: string): Profile => ({
  id,
  username: null,
  displayName: null,
  avatarUrl: null,
  bio: null,
  birthConfirmedAt: null,
  onboardingCompletedAt: null,
})
export async function fetchProfile(userId: string) {
  if (!supabase) return mockEnabled ? (mockProfiles.get(userId) ?? emptyProfile(userId)) : null
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw new Error(authErrorMessage(error))
  return data ? profileFromRow(data) : null
}
export async function confirmAge(userId: string) {
  if (!supabase) {
    if (mockEnabled) {
      const profile = {
        ...(mockProfiles.get(userId) ?? emptyProfile(userId)),
        birthConfirmedAt: new Date().toISOString(),
      }
      mockProfiles.set(userId, profile)
      return profile
    }
    throw new Error('Nincs internetkapcsolat vagy szerverbeállítás.')
  }
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, birth_confirmed_at: new Date().toISOString() })
    .select()
    .single()
  if (error) throw new Error(authErrorMessage(error))
  return profileFromRow(data)
}
export async function checkUsername(username: string) {
  if (!supabase) return true
  const { data, error } = await supabase.rpc('is_username_available', { candidate: username })
  if (error) throw new Error(authErrorMessage(error))
  return Boolean(data)
}
export async function saveProfile(userId: string, input: ProfileInput) {
  if (!supabase) {
    if (mockEnabled) {
      const profile = {
        ...(mockProfiles.get(userId) ?? emptyProfile(userId)),
        displayName: input.displayName,
        username: input.username,
        bio: input.bio ?? null,
      }
      mockProfiles.set(userId, profile)
      return profile
    }
    throw new Error('Nincs internetkapcsolat vagy szerverbeállítás.')
  }
  let avatarUrl: string | undefined
  if (input.avatarFile) {
    if (input.avatarFile.size > 2 * 1024 * 1024 || !input.avatarFile.type.startsWith('image/'))
      throw new Error('Az avatar legfeljebb 2 MB méretű kép lehet.')
    const path = `${userId}/avatar.webp`
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, input.avatarFile, { upsert: true, contentType: input.avatarFile.type })
    if (uploadError) throw new Error(authErrorMessage(uploadError))
    avatarUrl = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
  }
  const { data, error } = await supabase
    .from('profiles')
    .upsert({
      id: userId,
      display_name: input.displayName,
      username: input.username,
      bio: input.bio || null,
      ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
    })
    .select()
    .single()
  if (error) throw new Error(authErrorMessage(error))
  return profileFromRow(data)
}
export async function createGroup(userId: string, input: GroupInput) {
  if (!supabase) {
    if (mockEnabled) {
      const profile = {
        ...(mockProfiles.get(userId) ?? emptyProfile(userId)),
        onboardingCompletedAt: new Date().toISOString(),
      }
      mockProfiles.set(userId, profile)
      return
    }
    throw new Error('Nincs internetkapcsolat vagy szerverbeállítás.')
  }
  const { error } = await supabase.rpc('create_group_and_join', {
    group_name: input.name,
    group_description: input.description || null,
    group_goal: input.goal,
  })
  if (error) throw new Error(authErrorMessage(error))
  await supabase
    .from('profiles')
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq('id', userId)
}
export async function joinGroup(userId: string, code: string) {
  if (!supabase) {
    if (mockEnabled) {
      await createGroup(userId, { name: 'Mock társaság', goal: 1000000 })
      return
    }
    throw new Error('Nincs internetkapcsolat vagy szerverbeállítás.')
  }
  const { error } = await supabase.rpc('join_group_by_invite', { invite_code: code })
  if (error) throw new Error(authErrorMessage(error))
  await supabase
    .from('profiles')
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq('id', userId)
}
