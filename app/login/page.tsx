'use client'

import Link from 'next/link'
import { FormEvent, Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { FormAlert, PasswordInput } from '@/components/auth/fields'
import { errorMessage } from '@/lib/api'
import { authService, isChallenge } from '@/lib/services/auth.service'
import { startSession } from '@/lib/redux/auth.slice'
import { useAppSelector, useAuthHydrated } from '@/lib/redux/store'
import { getAccessToken, homePathFor, safeNext } from '@/lib/auth/session'
import { stashChallenge } from '@/lib/auth/challenge'

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const dispatch = useDispatch()
  const hydrated = useAuthHydrated()
  const user = useAppSelector((s) => s.auth.user)

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const notice = params.get('reset') === '1' ? 'Password updated. Sign in with your new password.' : ''

  // Already signed in → straight to the right dashboard.
  useEffect(() => {
    if (hydrated && user && getAccessToken()) {
      router.replace(safeNext(params.get('next'), user.accountType) || homePathFor(user.accountType))
    }
  }, [hydrated, user, params, router])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      setError('Enter your email or phone number and your password.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await authService.login(identifier.trim(), password)
      if (isChallenge(res)) {
        stashChallenge({ ...res, next: params.get('next') || undefined })
        router.push('/verify')
        return
      }
      const u = startSession(dispatch, res)
      router.replace(safeNext(params.get('next'), u.accountType) || res.redirectTo || homePathFor(u.accountType))
    } catch (err) {
      setError(errorMessage(err))
      setLoading(false)
    }
  }

  return (
    <>
      <span className="auth-eyebrow">Welcome back</span>
      <h1 className="auth-title">Sign in to Trovia</h1>
      <p className="auth-sub">Workers, clients and admins all sign in here. We&apos;ll take you to the right workspace.</p>

      <form className="auth-form" onSubmit={submit} noValidate>
        {notice && <FormAlert tone="success">{notice}</FormAlert>}
        <FormAlert>{error}</FormAlert>

        <label className="field" htmlFor="identifier">
          <span className="field-label">Email or phone number</span>
          <span className="input-icon">
            <Mail aria-hidden />
            <input
              id="identifier"
              className="input"
              autoComplete="username"
              placeholder="name@example.com or +234…"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              aria-invalid={Boolean(error) || undefined}
            />
          </span>
        </label>

        <div className="field">
          <span className="field-label-row">
            <label className="field-label" htmlFor="password">Password</label>
            <Link href="/forgot-password">Forgot password?</Link>
          </span>
          <PasswordInput id="password" value={password} onChange={setPassword} invalid={Boolean(error)} />
        </div>

        <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? <><Loader2 className="spin" /> Signing in…</> : <>Sign in <ArrowRight /></>}
        </button>
      </form>

      <p className="auth-alt">New to Trovia? <Link href="/register">Create an account</Link></p>
      <p className="auth-trust"><Lock /> Secured with encrypted sessions and one-time codes</p>
    </>
  )
}

export default function LoginPage() {
  return (
    <AuthShell aside="login" topRight={<>No account? <Link href="/register">Sign up</Link></>}>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
