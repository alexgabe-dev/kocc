import { beforeEach, describe, expect, it } from 'vitest'
import { authMock } from './auth.mock'
describe('mock auth integration contract', () => {
  beforeEach(async () => {
    await authMock.signOut()
  })
  it('restores a registration session and signs out', async () => {
    await authMock.signUp('new@kocc.test', 'password1')
    expect((await authMock.getSession())?.email).toBe('new@kocc.test')
    await authMock.signOut()
    expect(await authMock.getSession()).toBeNull()
  })
  it('notifies listeners about session changes', async () => {
    let email: string | undefined
    const unsubscribe = authMock.onAuthStateChange((user) => {
      email = user?.email
    })
    await authMock.signInWithPassword('member@kocc.test', 'password1')
    unsubscribe()
    expect(email).toBe('member@kocc.test')
  })
})
