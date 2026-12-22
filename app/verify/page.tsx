'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { ArrowLeft, ArrowRight, Loader2, MailCheck, ShieldCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { DevOtpHint, FormAlert, OtpInput, formatSeconds, useCountdown } from '@/components/auth/fields'
import { ApiError, errorMessage } from '@/lib/api'
import { authService } from '@/lib/services/auth.service'
import { startSession } from '@/lib/redux/auth.slice'
import { PendingChallenge, clearChallenge, readChallenge, remainingCooldown, stashChallenge } from '@/lib/auth/challenge'
import { homePathFor, safeNext } from '@/lib/auth/session'

export default function VerifyPage() {
  const router = useRouter()
  const dispatch = useDispatch()
  const [challenge, setChallenge] = useState<PendingChallenge | null>(null)
  const [missing, setMissing] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const timer = useCountdown(0)

  useEffect(() => {
    const c = readChallenge()
    if (!c) { setMissing(true); return }
    setChallenge(c)
    timer.restart(remainingCooldown(c))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const verify = async (value = code) => {
    if (!challenge || value.length !== 6 || loading) return
    setLoading(true)
    setError('')
    try {
      const res = await authService.verifyAccount(challenge.destination, value)
      const user = startSession(dispatch, res)
      clearChallenge()
      const target = safeNext(challenge.next, user.accountType) || res.redirectTo || homePathFor(user.accountType)
      router.replace(target + (target.includes('?') ? '&' : '?') + 'welcome=1')
    } catch (err) {
      setError(errorMessage(err))
      setCode('')
      setLoading(false)
    }
  }

  const resend = async () => {
    if (!challenge || timer.left > 0) return
    setResending(true)
    setError('')
    setInfo('')
    try {
      const res = await authService.resendCode(challenge.destination)
      const next = { ...challenge, devOtp: res.devOtp, resendAvailableIn: res.resendAvailableIn }
      stashChallenge(next)
      setChallenge(next)
      timer.restart(res.resendAvailableIn)
      setInfo(`A new code is on its way to ${challenge.maskedDestination}.`)
    } catch (err) {
      if (err instanceof ApiError && err.retryAfter) timer.restart(err.retryAfter)
      setError(errorMessage(err))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthShell aside="verify" topRight={<Link href="/login">Back to sign in</Link>}>
      {missing ? (
        <>
          <div className="auth-icon"><ShieldCheck /></div>
          <h1 className="auth-title">Nothing to verify yet</h1>
          <p className="auth-sub">Sign in or create an account and we&apos;ll send you a 6-digit code.</p>
          <div className="auth-form">
            <Link href="/login" className="btn btn-primary btn-lg btn-block">Sign in <ArrowRight /></Link>
            <Link href="/register" className="btn btn-outline btn-lg btn-block">Create an account</Link>
          </div>
        </>
      ) : (
        <>
          <button className="auth-back" onClick={() => router.back()}><ArrowLeft /> Back</button>
          <div className="auth-icon"><MailCheck /></div>
          <span className="auth-eyebrow">Verify your account</span>
          <h1 className="auth-title">Enter your 6-digit code</h1>
          <p className="auth-sub">
            We sent a code to <b>{challenge?.maskedDestination || 'your email'}</b>. It expires in 10 minutes.
          </p>

          <form className="auth-form" onSubmit={(e) => { e.preventDefault(); verify() }}>
            <FormAlert>{error}</FormAlert>
            {info && <FormAlert tone="success">{info}</FormAlert>}
            <OtpInput value={code} onChange={(v) => { setCode(v); setError('') }} onComplete={verify} invalid={Boolean(error)} disabled={loading} />
            <DevOtpHint code={challenge?.devOtp} />
            <button className="btn btn-primary btn-lg btn-block" disabled={loading || code.length !== 6}>
              {loading ? <><Loader2 className="spin" /> Verifying…</> : <>Verify and continue <ArrowRight /></>}
            </button>
            <p className="resend-row">
              Didn&apos;t get it?
              <button type="button" onClick={resend} disabled={timer.left > 0 || resending}>
                {resending ? 'Sending…' : timer.left > 0 ? `Resend in ${formatSeconds(timer.left)}` : 'Resend code'}
              </button>
            </p>
          </form>
          <p className="auth-trust"><ShieldCheck /> Check your spam folder if the email hasn&apos;t arrived.</p>
        </>
      )}
    </AuthShell>
  )
}
