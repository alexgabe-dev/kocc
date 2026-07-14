import Dexie, { type EntityTable } from 'dexie'
export type Mutation = {
  id: string
  type: string
  payload: unknown
  createdAt: number
  attempts: number
}
export type OnboardingDraft = {
  id: 'current'
  profile?: { displayName?: string; username?: string; bio?: string }
  group?: { name?: string; description?: string; goal?: number }
  updatedAt: number
}
export const db = new Dexie('kocc') as Dexie & {
  mutations: EntityTable<Mutation, 'id'>
  onboardingDraft: EntityTable<OnboardingDraft, 'id'>
}
db.version(1).stores({ mutations: 'id,createdAt,type' })
db.version(2).stores({ mutations: 'id,createdAt,type', onboardingDraft: 'id,updatedAt' })
