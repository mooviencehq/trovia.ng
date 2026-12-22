'use client'

import { ClipboardEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import { AlertCircle, Check, Eye, EyeOff, Info } from 'lucide-react'
import { passwordIssues, passwordStrength } from '@/lib/services/auth.service'

/** Six single-digit boxes with paste, arrow-key and backspace support. */
export function OtpInput({
  value,
  onChange,
  onComplete,
  invalid,
  disabled,
  autoFocus = true,
}: {
  value: string
  onChange: (v: string) => void
  onComplete?: (v: string) => void
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')

  useEffect(() => { if (autoFocus) refs.current[0]?.focus() }, [autoFocus])

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, 6)
    onChange(clean)
    if (clean.length === 6) onComplete?.(clean)
  }

  const setAt = (i: number, d: string) => {
    const arr = [...digits]
    arr[i] = d
    commit(arr.join(''))
  }

  const onInput = (i: number, raw: string) => {
    const d = raw.replace(/\D/g, '')
    if (!d) return
    if (d.length > 1) {
      // Autofill / paste into a single box
      commit((value.slice(0, i) + d).slice(0, 6))
      refs.current[Math.min(i + d.length, 5)]?.focus()
      return
    }
    setAt(i, d)
    if (i < 5) refs.current[i + 1]?.focus()
  }

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits[i]) setAt(i, '')
      else if (i > 0) { setAt(i - 1, ''); refs.current[i - 1]?.focus() }
    } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    else if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '')
    if (!text) return
    e.preventDefault()
    commit(text)
    refs.current[Math.min(text.length, 5)]?.focus()
  }

  return (
    <div className="otp-fields" role="group" aria-label="6-digit verification code" aria-invalid={invalid || undefined}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el }}
          value={d}
          className={d ? 'filled' : ''}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => onInput(i, e.target.value)}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  )
}

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder = '••••••••',
  autoComplete = 'current-password',
  invalid,
}: {
  id: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoComplete?: string
  invalid?: boolean
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="password-wrap">
      <input
        id={id}
        className="input"
        type={show ? 'text' : 'password'}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff /> : <Eye />}
      </button>
    </div>
  )
}

const RULES = ['At least 8 characters', 'At least one letter', 'At least one number']
const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const issues = passwordIssues(password)
  const score = issues.length ? Math.min(passwordStrength(password), 1) : Math.max(passwordStrength(password), 2)
  return (
    <div className="strength" data-score={score} aria-live="polite">
      <div className="strength-bars"><span /><span /><span /><span /></div>
      <ul className="strength-rules">
        {RULES.map((r) => (
          <li key={r} className={issues.includes(r) ? '' : 'ok'}>{issues.includes(r) ? <Info /> : <Check />}{r}</li>
        ))}
        <li style={{ marginLeft: 'auto', fontWeight: 650 }}>{LABELS[score]}</li>
      </ul>
    </div>
  )
}

export function FormAlert({ tone = 'danger', children }: { tone?: 'danger' | 'success' | 'info'; children: React.ReactNode }) {
  if (!children) return null
  return (
    <div className={`callout callout-${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      {tone === 'success' ? <Check /> : <AlertCircle />}
      <div>{children}</div>
    </div>
  )
}

/** Counts down from `seconds`; call restart(n) after each resend. */
export function useCountdown(initial: number) {
  const [left, setLeft] = useState(initial)
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  return { left, restart: (n: number) => setLeft(n) }
}

export const formatSeconds = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function DevOtpHint({ code }: { code?: string | null }) {
  if (!code || process.env.NODE_ENV === 'production') return null
  return <span className="dev-hint">Dev code: <code>{code}</code></span>
}
