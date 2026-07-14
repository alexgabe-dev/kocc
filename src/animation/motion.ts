export const motion = {
  fade: { duration: 140, easing: 'var(--ease-standard)' },
  scale: { duration: 220, easing: 'var(--ease-emphasized)' },
  slide: { duration: 220, easing: 'var(--ease-emphasized)' },
  toast: { duration: 220, easing: 'var(--ease-spring)' },
  sheet: { duration: 360, easing: 'var(--ease-emphasized)' },
  page: { duration: 220, easing: 'var(--ease-emphasized)' },
} as const
export const canAnimate = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
