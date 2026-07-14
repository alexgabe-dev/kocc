import { For, Show, createUniqueId, type JSX, type ParentProps } from 'solid-js'
import { LoaderCircle, X } from 'lucide-solid'
import styles from './components.module.css'

type ButtonProps = ParentProps<
  JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
  }
>
export function Button(props: ButtonProps) {
  return (
    <button
      {...props}
      class={`${styles.button} ${styles[props.variant ?? 'primary']} ${styles[`button${props.size ?? 'md'}`]} ${props.class ?? ''}`}
      aria-busy={props.loading || undefined}
      disabled={props.disabled || props.loading}
    >
      {props.loading && <LoadingSpinner size="sm" />}
      <span>{props.children}</span>
    </button>
  )
}
export function IconButton(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; loading?: boolean },
) {
  return (
    <button
      type={props.type ?? 'button'}
      {...props}
      class={`${styles.iconButton} ${props.class ?? ''}`}
      aria-label={props.label}
      aria-busy={props.loading || undefined}
      disabled={props.disabled || props.loading}
    >
      {props.loading ? <LoadingSpinner size="sm" /> : props.children}
    </button>
  )
}
export function Card(
  props: ParentProps<JSX.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }>,
) {
  return (
    <div
      {...props}
      class={`${styles.card} ${props.interactive ? styles.interactive : ''} ${props.class ?? ''}`}
    >
      {props.children}
    </div>
  )
}
export function Avatar(props: { name: string; src?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div
      class={`${styles.avatar} ${styles[`avatar${props.size ?? 'md'}`]}`}
      aria-label={props.name}
      role="img"
    >
      {props.src ? (
        <img src={props.src} alt="" />
      ) : (
        <span>{props.name.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  )
}
export function Input(
  props: JSX.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string },
) {
  const fallbackId = createUniqueId()
  const id = () => props.id ?? fallbackId
  return (
    <label class={styles.fieldGroup} for={id()}>
      {props.label && <span>{props.label}</span>}
      <input
        {...props}
        id={id()}
        class={`${styles.field} ${props.error ? styles.invalid : ''} ${props.class ?? ''}`}
        aria-invalid={Boolean(props.error)}
        aria-describedby={props.error ? `${id()}-error` : undefined}
      />
      {props.error && <small id={`${id()}-error`}>{props.error}</small>}
    </label>
  )
}
export function Textarea(
  props: JSX.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string },
) {
  const fallbackId = createUniqueId()
  const id = () => props.id ?? fallbackId
  return (
    <label class={styles.fieldGroup} for={id()}>
      {props.label && <span>{props.label}</span>}
      <textarea
        {...props}
        id={id()}
        class={`${styles.field} ${styles.textarea} ${props.error ? styles.invalid : ''} ${props.class ?? ''}`}
        aria-invalid={Boolean(props.error)}
        aria-describedby={props.error ? `${id()}-error` : undefined}
      />
      {props.error && <small id={`${id()}-error`}>{props.error}</small>}
    </label>
  )
}
export function Badge(props: ParentProps<{ tone?: 'neutral' | 'primary' | 'success' | 'danger' }>) {
  return (
    <span class={`${styles.badge} ${styles[`badge${props.tone ?? 'neutral'}`]}`}>
      {props.children}
    </span>
  )
}
export function Chip(
  props: ParentProps<JSX.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }>,
) {
  return (
    <button
      {...props}
      class={`${styles.chip} ${props.selected ? styles.selected : ''} ${props.class ?? ''}`}
      aria-pressed={props.selected}
    >
      {props.children}
    </button>
  )
}
export function ProgressBar(props: { value: number; label?: string }) {
  const value = () => Math.max(0, Math.min(100, props.value))
  return (
    <div class={styles.progressGroup}>
      {props.label && <span>{props.label}</span>}
      <div
        class={styles.progress}
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={value()}
      >
        <i style={{ transform: `scaleX(${value() / 100})` }} />
      </div>
    </div>
  )
}
export function Skeleton(props: { height?: string; width?: string; label?: string }) {
  return (
    <span
      class={styles.skeleton}
      style={{ height: props.height ?? '1em', width: props.width ?? '100%' }}
      aria-label={props.label ?? 'Loading'}
      role="status"
    />
  )
}
export function LoadingSpinner(props: { size?: 'sm' | 'md' | 'lg'; label?: string }) {
  return (
    <LoaderCircle
      class={`${styles.spinner} ${styles[`spinner${props.size ?? 'md'}`]}`}
      aria-label={props.label ?? 'Loading'}
      role="status"
    />
  )
}
export function Toast(props: {
  open: boolean
  message: string
  tone?: 'neutral' | 'success' | 'danger'
  onDismiss?: () => void
}) {
  return (
    <Show when={props.open}>
      <div class={`${styles.toast} ${styles[`toast${props.tone ?? 'neutral'}`]}`} role="status">
        <span>{props.message}</span>
        {props.onDismiss && (
          <button aria-label="Dismiss notification" onClick={props.onDismiss}>
            <X size={16} />
          </button>
        )}
      </div>
    </Show>
  )
}
export function Dialog(props: ParentProps<{ open: boolean; title: string; onClose: () => void }>) {
  return (
    <Show when={props.open}>
      <div
        class={styles.backdrop}
        role="presentation"
        onClick={(e) => {
          if (e.currentTarget === e.target) props.onClose()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') props.onClose()
        }}
      >
        <section
          class={styles.dialog}
          role="dialog"
          aria-modal="true"
          aria-label={props.title}
          tabindex="-1"
        >
          <header>
            <h2>{props.title}</h2>
            <IconButton label="Close dialog" onClick={props.onClose}>
              <X size={20} />
            </IconButton>
          </header>
          {props.children}
        </section>
      </div>
    </Show>
  )
}
export const Modal = Dialog
export function BottomSheet(
  props: ParentProps<{ open: boolean; title?: string; onClose: () => void }>,
) {
  return (
    <Show when={props.open}>
      <div
        class={styles.backdrop}
        role="presentation"
        onClick={(e) => {
          if (e.currentTarget === e.target) props.onClose()
        }}
      >
        <section
          class={styles.sheet}
          role="dialog"
          aria-modal="true"
          aria-label={props.title ?? 'Bottom sheet'}
        >
          <i class={styles.handle} />
          <header>
            {props.title && <h2>{props.title}</h2>}
            <IconButton label="Close sheet" onClick={props.onClose}>
              <X size={20} />
            </IconButton>
          </header>
          {props.children}
        </section>
      </div>
    </Show>
  )
}
export function EmptyState(
  props: ParentProps<{ title: string; description: string; icon?: JSX.Element }>,
) {
  return (
    <div class={styles.emptyState}>
      {props.icon && <div class={styles.emptyIcon}>{props.icon}</div>}
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      {props.children}
    </div>
  )
}
export function FloatingActionButton(
  props: ParentProps<
    JSX.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; extended?: boolean }
  >,
) {
  return (
    <button
      {...props}
      class={`${styles.fab} ${props.extended ? styles.extended : ''} ${props.class ?? ''}`}
      aria-label={props.label}
    >
      {props.children}
      {props.extended && <span>{props.label}</span>}
    </button>
  )
}
export function ContextMenu(
  props: ParentProps<{ open: boolean; x: number; y: number; label?: string }>,
) {
  return (
    <Show when={props.open}>
      <div
        class={styles.contextMenu}
        role="menu"
        aria-label={props.label ?? 'Context menu'}
        style={{ transform: `translate3d(${props.x}px,${props.y}px,0)` }}
      >
        {props.children}
      </div>
    </Show>
  )
}
export function Dropdown(
  props: ParentProps<{ label: string; open: boolean; onToggle: () => void }>,
) {
  const id = createUniqueId()
  return (
    <div class={styles.dropdown}>
      <button
        class={styles.dropdownTrigger}
        aria-expanded={props.open}
        aria-controls={id}
        onClick={() => props.onToggle()}
      >
        {props.label}
      </button>
      <Show when={props.open}>
        <div id={id} class={styles.dropdownMenu} role="menu">
          {props.children}
        </div>
      </Show>
    </div>
  )
}
export function Switch(props: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}) {
  const id = createUniqueId()
  return (
    <label class={styles.switch} for={id}>
      <span>{props.label}</span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={props.checked}
        disabled={props.disabled}
        onClick={() => props.onChange(!props.checked)}
      >
        <i />
      </button>
    </label>
  )
}
export function SegmentedControl<T extends string>(props: {
  value: T
  options: readonly { value: T; label: string; disabled?: boolean }[]
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div class={styles.segmented} role="group" aria-label={props.label}>
      <For each={props.options}>
        {(option) => (
          <button
            type="button"
            classList={{ [styles.segmentedSelected]: props.value === option.value }}
            aria-pressed={props.value === option.value}
            disabled={option.disabled}
            onClick={() => props.onChange(option.value)}
          >
            {option.label}
          </button>
        )}
      </For>
    </div>
  )
}
