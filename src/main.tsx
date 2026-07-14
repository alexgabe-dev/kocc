import { render } from 'solid-js/web'
import { QueryClient, QueryClientProvider } from '@tanstack/solid-query'
import { Router } from '@solidjs/router'
import { registerSW } from 'virtual:pwa-register'
import { App } from '@/app/App'
import { AuthProvider } from '@/features/auth/auth.store'
import '@/styles/global.css'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, gcTime: 86_400_000, retry: 1, refetchOnWindowFocus: false },
  },
})
registerSW({ immediate: true })
render(
  () => (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <App />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  ),
  document.getElementById('root')!,
)
