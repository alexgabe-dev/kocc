import type { JSX, ParentProps } from 'solid-js'
import styles from './layout.module.css'

type BoxProps = ParentProps<JSX.HTMLAttributes<HTMLDivElement>>
export function SafeArea(props: BoxProps) {
  return (
    <div {...props} class={`${styles.safeArea} ${props.class ?? ''}`}>
      {props.children}
    </div>
  )
}
export function Container(props: BoxProps & { size?: 'compact' | 'default' | 'wide' }) {
  return (
    <div
      {...props}
      class={`${styles.container} ${styles[props.size ?? 'default']} ${props.class ?? ''}`}
    >
      {props.children}
    </div>
  )
}
export function Stack(
  props: BoxProps & {
    gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    align?: 'start' | 'center' | 'end' | 'stretch'
  },
) {
  return (
    <div
      {...props}
      class={`${styles.stack} ${styles[`gap${props.gap ?? 'md'}`]} ${styles[`align${props.align ?? 'stretch'}`]} ${props.class ?? ''}`}
    >
      {props.children}
    </div>
  )
}
export function Inline(
  props: BoxProps & {
    gap?: 'xs' | 'sm' | 'md' | 'lg'
    align?: 'start' | 'center' | 'end'
    justify?: 'start' | 'center' | 'between' | 'end'
    wrap?: boolean
  },
) {
  return (
    <div
      {...props}
      class={`${styles.inline} ${styles[`gap${props.gap ?? 'sm'}`]} ${styles[`align${props.align ?? 'center'}`]} ${styles[`justify${props.justify ?? 'start'}`]} ${props.wrap ? styles.wrap : ''} ${props.class ?? ''}`}
    >
      {props.children}
    </div>
  )
}
export function Spacer(props: { size?: number }) {
  return <div aria-hidden="true" style={{ height: `${props.size ?? 1}px` }} />
}
export function Screen(props: BoxProps) {
  return (
    <div {...props} class={`${styles.screen} ${props.class ?? ''}`}>
      {props.children}
    </div>
  )
}
export function Section(props: BoxProps & { title?: string; description?: string }) {
  return (
    <div {...props} class={`${styles.section} ${props.class ?? ''}`}>
      {props.title && (
        <header>
          <h2>{props.title}</h2>
          {props.description && <p>{props.description}</p>}
        </header>
      )}
      {props.children}
    </div>
  )
}
export function GlassCard(props: BoxProps) {
  return (
    <div {...props} class={`${styles.glassCard} ${props.class ?? ''}`}>
      {props.children}
    </div>
  )
}
