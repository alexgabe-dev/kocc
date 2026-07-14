import { For, type Component } from 'solid-js'
import { House, MessageCircle, Plus, Trophy, UserRound } from 'lucide-solid'
import styles from './BottomNavigation.module.css'
export type NavItem = {
  id: string
  label: string
  icon: Component<{ size?: number; strokeWidth?: number }>
}
export const navigationItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'add', label: 'Add', icon: Plus },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'profile', label: 'Profile', icon: UserRound },
]
export function BottomNavigation(props: {
  items: NavItem[]
  activeId: string
  onChange: (id: string) => void
}) {
  return (
    <nav class={styles.nav} aria-label="Primary navigation">
      <For each={props.items}>
        {(item) => {
          const Icon = item.icon
          return (
            <button
              class={styles.item}
              classList={{ [styles.active]: props.activeId === item.id }}
              onClick={() => props.onChange(item.id)}
              aria-current={props.activeId === item.id ? 'page' : undefined}
            >
              <Icon size={22} strokeWidth={props.activeId === item.id ? 2.5 : 2} />
              <span>{item.label}</span>
            </button>
          )
        }}
      </For>
    </nav>
  )
}
