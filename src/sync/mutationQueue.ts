import { db, type Mutation } from './database'
export async function enqueueMutation(mutation: Omit<Mutation, 'id' | 'createdAt' | 'attempts'>) {
  const item: Mutation = {
    ...mutation,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    attempts: 0,
  }
  await db.mutations.add(item)
  return item
}
export async function flushMutationQueue(execute: (mutation: Mutation) => Promise<void>) {
  if (!navigator.onLine) return
  for (const item of await db.mutations.orderBy('createdAt').toArray()) {
    try {
      await execute(item)
      await db.mutations.delete(item.id)
    } catch {
      await db.mutations.update(item.id, { attempts: item.attempts + 1 })
      break
    }
  }
}
