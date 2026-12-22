/**
 * Carries a pending verification (from register or an unverified login) to the
 * /verify page without putting the destination in the URL.
 */
export interface PendingChallenge {
  destination: string
  maskedDestination: string
  resendAvailableIn: number
  devOtp?: string
  next?: string
  issuedAt?: number
}

const KEY = 'trovia_pending_verification'

export function stashChallenge(c: PendingChallenge) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...c, issuedAt: Date.now() }))
}

export function readChallenge(): PendingChallenge | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as PendingChallenge) : null
  } catch {
    return null
  }
}

export function clearChallenge() {
  sessionStorage.removeItem(KEY)
}

/** Seconds left on the resend cooldown, accounting for time already spent. */
export function remainingCooldown(c: PendingChallenge) {
  const elapsed = c.issuedAt ? Math.floor((Date.now() - c.issuedAt) / 1000) : 0
  return Math.max(0, (c.resendAvailableIn || 0) - elapsed)
}
