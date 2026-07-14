import { createSignal, onCleanup, onMount } from 'solid-js'

export function useOnline() {
  const [online, setOnline] = createSignal(navigator.onLine)
  onMount(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    onCleanup(() => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    })
  })
  return online
}
