export function authErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : ''
  const normalized = message.toLowerCase()
  if (normalized.includes('invalid login')) return 'Hibás email cím vagy jelszó.'
  if (normalized.includes('already registered')) return 'Ezzel az email címmel már létezik fiók.'
  if (normalized.includes('rate limit')) return 'Túl sok próbálkozás történt. Próbáld meg később.'
  if (normalized.includes('network') || normalized.includes('fetch'))
    return 'Nem sikerült csatlakozni. Ellenőrizd az internetkapcsolatot.'
  if (normalized.includes('expired') || normalized.includes('otp'))
    return 'A link lejárt, érvénytelen vagy már felhasználták.'
  return 'Valami nem sikerült. Próbáld meg újra.'
}
