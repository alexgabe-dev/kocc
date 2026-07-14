/**
 * Opt-in compositor-only transitions. Motion One remains available for complex
 * shared-element transitions; use the native compositor for simple entrances.
 */
export function enter(element: HTMLElement) {
  return element.animate(
    [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
  )
}

export function exit(element: HTMLElement) {
  return element.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(8px)' },
    ],
    { duration: 140, easing: 'ease-out', fill: 'both' },
  )
}
