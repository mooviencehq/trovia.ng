'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Loader2, Mail, MailCheck } from 'lucide-react'
import { AuthShell, StepDots } from '@/components/auth/auth-shell'
import { DevOtpHint, FormAlert, OtpInput, PasswordInput, PasswordStrength, formatSeconds, useCountdown } from '@/components/auth/fields'
import { ApiError, errorMessage } from '@/lib/api'
import { authService, passwordIssues } from '@/lib/services/auth.service'

type Step = 'identify' | 'code' | 'password' | 'done'
const ORDER: Step[] = ['identify', 'code', 'password', 'done']

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('identify')
  const [identifier, setIdentifier] = useState('')
  const [code, setCode] = useState('')
  const [devOtp, setDevOtp] = useState<string | undefined>()
  const [resetToken, setResetToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const timer = useCountdown(0)

  const run = async (fn: () => Promise<void>) => {
    setLoading(true)
    setError('')
    try { await fn() } catch (err) {
      if (err instanceof ApiError && err.retryAfter) timer.restart(err.retryAfter)
      setError(errorMessage(err))
    } finally { setLoading(false) }
  }

  const requestCode = (e?: FormEvent) => {
    e?.preventDefault()
    if (!identifier.trim()) { setError('Enter the email or phone number on your account.'); return }
    run(async () => {
      const res = await authService.forgotPassword(identifier.trim())
      setDevOtp(res.devOtp)
      timer.restart(res.resendAvailableIn)
      setInfo(step === 'code' ? 'A new code is on its way.' : '')
      setCode('')
      setStep('code')
    })
  }

  const checkCode = (value = code) => {
    if (value.length !== 6 || loading) return
    run(async () => {
      const res = await authService.verifyResetCode(identifier.trim(), value)
      setResetToken(res.resetToken)
      setInfo('')
      setStep('password')
    })
  }

  const savePassword = (e: FormEvent) => {
    e.preventDefault()
    if (passwordIssues(password).length) { setError('Password does not meet the requirements.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    run(async () => {
      await authService.resetPassword(resetToken, password)
      setStep('done')
    })
  }

  return (
    <AuthShell aside="reset" topRight={<>Remembered it? <Link href="/login">Sign in</Link></>}>
      <StepDots total={4} current={ORDER.indexOf(step)} />

      {step === 'identify' && (
        <>
          <Link href="/login" className="auth-back"><ArrowLeft /> Back to sign in</Link>
          <div className="auth-icon"><KeyRound /></div>
          <span className="auth-eyebrow">Password reset</span>
          <h1 className="auth-title">Forgot your password?</h1>
          <p className="auth-sub">Enter the email or phone number on your account and we&apos;ll send you a 6-digit reset code.</p>
          <form className="auth-form" onSubmit={requestCode} noValidate>
            <FormAlert>{error}</FormAlert>
            <label className="field">
              <span className="field-label">Email or phone number</span>
              <span className="input-icon"><Mail aria-hidden />
                <input className="input" autoComplete="username" autoFocus placeholder="name@example.com" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              </span>
            </label>
            <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? <><Loader2 className="spin" /> Sending code…</> : <>Send reset code <ArrowRight /></>}
            </button>
          </form>
        </>
      )}

      {step === 'code' && (
        <>
          <button className="auth-back" onClick={() => { setStep('identify'); setError('') }}><ArrowLeft /> Use a different email</button>
          <div className="auth-icon"><MailCheck /></div>
          <span className="auth-eyebrow">Check your inbox</span>
          <h1 className="auth-title">Enter the reset code</h1>
          <p className="auth-sub">If an account matches <b>{identifier}</b>, a 6-digit code is on its way. It expires in 10 minutes.</p>
          <form className="auth-form" onSubmit={(e) => { e.preventDefault(); checkCode() }}>
            <FormAlert>{error}</FormAlert>
            {info && <FormAlert tone="success">{info}</FormAlert>}
            <OtpInput value={code} onChange={(v) => { setCode(v); setError('') }} onComplete={checkCode} invalid={Boolean(error)} disabled={loading} />
            <DevOtpHint code={devOtp} />
            <button className="btn btn-primary btn-lg btn-block" disabled={loading || code.length !== 6}>
              {loading ? <><Loader2 className="spin" /> Checking…</> : <>Continue <ArrowRight /></>}
            </button>
            <p className="resend-row">
              Didn&apos;t get it?
              <button type="button" onClick={() => requestCode()} disabled={timer.left > 0 || loading}>
                {timer.left > 0 ? `Resend in ${formatSeconds(timer.left)}` : 'Resend code'}
              </button>
            </p>
          </form>
        </>
      )}

      {step === 'password' && (
        <>
          <div className="auth-icon"><KeyRound /></div>
          <span className="auth-eyebrow">Almost done</span>
          <h1 className="auth-title">Choose a new password</h1>
          <p className="auth-sub">You&apos;ll be signed out of other devices once it&apos;s changed.</p>
          <form className="auth-form" onSubmit={savePassword} noValidate>
            <FormAlert>{error}</FormAlert>
            <div className="field">
              <label className="field-label" htmlFor="pw">New password</label>
              <PasswordInput id="pw" autoComplete="new-password" placeholder="Create a password" value={password} onChange={setPassword} />
              <PasswordStrength password={password} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="pw2">Confirm new password</label>
              <PasswordInput id="pw2" autoComplete="new-password" placeholder="Repeat your password" value={confirm} onChange={setConfirm} invalid={Boolean(confirm) && confirm !== password} />
              {confirm && confirm !== password && <p className="field-error">Passwords do not match</p>}
            </div>
            <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? <><Loader2 className="spin" /> Saving…</> : <>Update password <ArrowRight /></>}
            </button>
          </form>
        </>
      )}

      {step === 'done' && (
        <>
          <div className="auth-icon success"><CheckCircle2 /></div>
          <span className="auth-eyebrow">All set</span>
          <h1 className="auth-title">Password updated</h1>
          <p className="auth-sub">Your password has been changed. Sign in with your new password to continue.</p>
          <button className="btn btn-primary btn-lg btn-block" onClick={() => router.push('/login?reset=1')}>Go to sign in <ArrowRight /></button>
        </>
      )}
    </AuthShell>
  )
}
