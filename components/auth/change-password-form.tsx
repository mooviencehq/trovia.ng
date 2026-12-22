'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { KeyRound, Loader2 } from 'lucide-react'
import { FormAlert, PasswordInput, PasswordStrength } from './fields'
import { errorMessage } from '@/lib/api'
import { authService, passwordIssues } from '@/lib/services/auth.service'
import { persistSession } from '@/lib/auth/session'
import { useDispatch } from 'react-redux'
import { tokensRefreshed } from '@/lib/redux/auth.slice'

/** Signed-in password change. Other sessions are revoked by the API. */
export function ChangePasswordForm({ compact = false }: { compact?: boolean }) {
  const dispatch = useDispatch()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setDone('')
    if (!current) return setError('Enter your current password.')
    if (passwordIssues(next).length) return setError('New password does not meet the requirements.')
    if (next !== confirm) return setError('New passwords do not match.')
    setLoading(true)
    try {
      const res = await authService.changePassword(current, next)
      persistSession(res)
      dispatch(tokensRefreshed(res))
      setCurrent(''); setNext(''); setConfirm('')
      setDone('Password changed. Other devices have been signed out.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="stack-12" noValidate>
      {!compact && (
        <div className="panel-heading" style={{ marginBottom: 4 }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><KeyRound size={17} /> Change password</h2>
            <p>Use at least 8 characters with a letter and a number.</p>
          </div>
        </div>
      )}
      <FormAlert>{error}</FormAlert>
      {done && <FormAlert tone="success">{done}</FormAlert>}
      <div className="field">
        <span className="field-label-row">
          <label className="field-label" htmlFor="cp-current">Current password</label>
          <Link href="/forgot-password">Forgot it?</Link>
        </span>
        <PasswordInput id="cp-current" value={current} onChange={setCurrent} />
      </div>
      <div className="field-grid-2">
        <div className="field">
          <label className="field-label" htmlFor="cp-new">New password</label>
          <PasswordInput id="cp-new" autoComplete="new-password" value={next} onChange={setNext} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="cp-confirm">Confirm new password</label>
          <PasswordInput id="cp-confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} invalid={Boolean(confirm) && confirm !== next} />
        </div>
      </div>
      <PasswordStrength password={next} />
      <div>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? <><Loader2 className="spin" /> Updating…</> : 'Update password'}
        </button>
      </div>
    </form>
  )
}
