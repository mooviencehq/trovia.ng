/** Display helpers shared by every dashboard page. */

const NGN = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
const NUM = new Intl.NumberFormat('en-NG')

export function naira(value: unknown) {
  const n = Number(value)
  return Number.isFinite(n) ? NGN.format(n) : '—'
}

/** ₦1.2m / ₦450k for tight spaces such as metric cards. */
export function nairaShort(value: unknown) {
  const n = Number(value) || 0
  if (Math.abs(n) >= 1_000_000) return `₦${(n / 1_000_000).toFixed(n >= 10_000_000 ? 1 : 2).replace(/\.0+$/, '')}m`
  if (Math.abs(n) >= 10_000) return `₦${Math.round(n / 1000)}k`
  return NGN.format(n)
}

export function num(value: unknown) {
  const n = Number(value)
  return Number.isFinite(n) ? NUM.format(n) : '—'
}

export function pct(value: unknown, digits = 0) {
  const n = Number(value)
  return Number.isFinite(n) ? `${(n * 100).toFixed(digits)}%` : '—'
}

export function date(value: unknown) {
  if (!value) return '—'
  const d = new Date(value as string)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function dateTime(value: unknown) {
  if (!value) return '—'
  const d = new Date(value as string)
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

export function ago(value: unknown) {
  if (!value) return '—'
  const then = new Date(value as string).getTime()
  if (Number.isNaN(then)) return '—'
  const s = Math.round((Date.now() - then) / 1000)
  if (s < 0) return `in ${until(value)}`
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d}d ago`
  return date(value)
}

export function until(value: unknown) {
  const ms = new Date(value as string).getTime() - Date.now()
  if (Number.isNaN(ms)) return '—'
  const d = Math.round(ms / 86_400_000)
  if (d >= 1) return `${d} day${d === 1 ? '' : 's'}`
  const h = Math.max(1, Math.round(ms / 3_600_000))
  return `${h} hour${h === 1 ? '' : 's'}`
}

/** IN_PROGRESS → "In progress". */
export function labelize(value: unknown) {
  if (value === null || value === undefined || value === '') return '—'
  const s = String(value).replace(/_/g, ' ').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function initials(name?: string | null) {
  if (!name) return '?'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('')
}

export function budget(job: { minBudget?: number | null; maxBudget?: number | null } | null | undefined) {
  if (!job) return '—'
  const { minBudget: lo, maxBudget: hi } = job
  if (lo && hi && lo !== hi) return `${nairaShort(lo)} – ${nairaShort(hi)}`
  if (hi || lo) return naira(hi || lo)
  return 'Negotiable'
}

export function place(x: { lga?: { name?: string } | null; state?: { name?: string } | null } | null | undefined) {
  if (!x) return '—'
  return [x.lga?.name, x.state?.name].filter(Boolean).join(', ') || '—'
}

export function today() {
  return new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
