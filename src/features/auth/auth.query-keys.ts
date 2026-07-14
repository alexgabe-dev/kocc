export const authQueryKeys = {
  session: ['auth', 'session'] as const,
  profile: (userId: string) => ['auth', 'profile', userId] as const,
  username: (username: string) => ['auth', 'username', username] as const,
}
