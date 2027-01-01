'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, GraduationCap, Hammer, Loader2, Mail, Phone, User, Users } from 'lucide-react'
import { AuthShell, StepDots } from '@/components/auth/auth-shell'
import { FormAlert, PasswordInput, PasswordStrength } from '@/components/auth/fields'
import { LocationSelector, LocationValue } from '@/components/location-selector'
import { errorMessage } from '@/lib/api'
import { authService, passwordIssues, RegisterPayload } from '@/lib/services/auth.service'
import { stashChallenge } from '@/lib/auth/challenge'
import { useDispatch } from 'react-redux'
import { startSession } from '@/lib/redux/auth.slice'
import { homePathFor } from '@/lib/auth/session'

type AccountChoice = RegisterPayload['accountType']

const ROLES: { value: AccountChoice; title: string; text: string; Icon: typeof Hammer }[] = [
  { value: 'WORKER', title: 'I want to find work', text: 'Artisans and professionals: get discovered, apply to nearby jobs and get paid securely.', Icon: Hammer },
  { value: 'CLIENT', title: 'I want to hire', text: 'Homeowners and businesses: post jobs and hire verified local pros.', Icon: BriefcaseBusiness },
  { value: 'BOTH', title: 'Both', text: 'Offer your skills and hire others from one account. Switch workspaces anytime.', Icon: Users },
  { value: 'APPRENTICE', title: 'I want to learn a trade', text: 'Become an apprentice: find a professional to train under and grow your skills.', Icon: GraduationCap },
]

const LOCATION_COPY = {
  state: { label: 'State', hint: 'The state where you live or work.', placeholder: 'Select state' },
  lga: { label: 'City', hint: 'Your city or local government area.', placeholder: 'Select city' },
  ward: { label: 'Neighbourhood', hint: 'The area inside your city.', placeholder: 'Select neighbourhood' },
  community: { label: 'Street, estate or village', hint: 'Search the list. If your area is not listed, type it in the manual address box below.', placeholder: 'Select street or area' },
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[0-9]{10,15}$/

export function RegisterPage() {
  const dispatch = useDispatch()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [accountType, setAccountType] = useState<AccountChoice>('WORKER')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [location, setLocation] = useState<LocationValue>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  // Landing-page CTAs pass ?as=client|worker|both to preselect the account type.
  useEffect(() => {
    const as = new URLSearchParams(window.location.search).get('as')
    if (as === 'client') setAccountType('CLIENT')
    else if (as === 'worker') setAccountType('WORKER')
    else if (as === 'both') setAccountType('BOTH')
    else if (as === 'apprentice') setAccountType('APPRENTICE')
  }, [])

  const validateDetails = () => {
    const e: Record<string, string> = {}
    if (fullName.trim().length < 2) e.fullName = 'Enter your full name'
    if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address'
    const cleanPhone = phone.replace(/[\s-]/g, '')
    if (cleanPhone && !PHONE_RE.test(cleanPhone)) e.phone = 'Use digits only, e.g. +2348012345678'
    if (passwordIssues(password).length) e.password = 'Password does not meet the requirements'
    if (confirm !== password) e.confirm = 'Passwords do not match'
    if (!terms) e.terms = 'Please accept the terms to continue'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (skipLocation = false) => {
    setLoading(true)
    setSubmitError('')
    const loc = skipLocation ? {} : location
    try {
      const res = await authService.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.replace(/[\s-]/g, '') || undefined,
        password,
        accountType,
        stateId: loc.stateId,
        lgaId: loc.lgaId,
        wardId: loc.wardId,
        communityId: loc.communityId,
        address: loc.address?.trim() || undefined,
        latitude: loc.latitude,
        longitude: loc.longitude,
      })
      // Admins can switch email verification off, in which case sign-up returns a session directly.
      if ((res as any).accessToken) {
        const u = startSession(dispatch, res as any)
        router.replace(`${(res as any).redirectTo || homePathFor(u.accountType)}?welcome=1`)
        return
      }
      stashChallenge(res)
      router.push('/verify')
    } catch (err) {
      setSubmitError(errorMessage(err))
      // Duplicate account / validation errors belong to the details step.
      if (/exists|email|phone|password/i.test(errorMessage(err))) setStep(1)
      setLoading(false)
    }
  }

  const next = (e: FormEvent) => {
    e.preventDefault()
    if (step === 1 && !validateDetails()) return
    setSubmitError('')
    setStep((s) => s + 1)
  }

  const err = (k: string) => errors[k] && <p className="field-error">{errors[k]}</p>

  return (
    <AuthShell aside="register" topRight={<>Have an account? <Link href="/login">Sign in</Link></>}>
      <StepDots total={4} current={step} />

      {step > 0 && (
        <button className="auth-back" onClick={() => setStep((s) => s - 1)} disabled={loading}><ArrowLeft /> Back</button>
      )}

      {step === 0 && (
        <form onSubmit={next}>
          <span className="auth-eyebrow">Step 1 of 3</span>
          <h1 className="auth-title">How will you use Trovia?</h1>
          <p className="auth-sub">This sets up the right workspace for you. Choosing &ldquo;Both&rdquo; lets you switch any time.</p>
          <div className="role-cards" role="radiogroup" aria-label="Account type">
            {ROLES.map(({ value, title, text, Icon }) => (
              <button
                type="button"
                key={value}
                role="radio"
                aria-checked={accountType === value}
                className="role-card"
                onClick={() => setAccountType(value)}
              >
                <span className="role-card-icon"><Icon /></span>
                <span><b>{title}</b><small>{text}</small></span>
                <span className="role-card-check">{accountType === value && <Check />}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: 22 }}>Continue <ArrowRight /></button>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={next} noValidate>
          <span className="auth-eyebrow">Step 2 of 3</span>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-sub">We&apos;ll send a 6-digit code to your email to confirm it&apos;s you.</p>
          <div className="auth-form">
            <FormAlert>{submitError}</FormAlert>
            <label className="field">
              <span className="field-label">Full name</span>
              <span className="input-icon"><User aria-hidden />
                <input className="input" autoComplete="name" placeholder="e.g. Chinedu Okafor" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={Boolean(errors.fullName) || undefined} />
              </span>
              {err('fullName')}
            </label>
            <label className="field">
              <span className="field-label">Email address</span>
              <span className="input-icon"><Mail aria-hidden />
                <input className="input" type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email) || undefined} />
              </span>
              {err('email')}
            </label>
            <label className="field">
              <span className="field-label">Phone number <span style={{ color: 'var(--ink-400)', fontWeight: 500 }}>(optional)</span></span>
              <span className="input-icon"><Phone aria-hidden />
                <input className="input" type="tel" autoComplete="tel" placeholder="+234 801 234 5678" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={Boolean(errors.phone) || undefined} />
              </span>
              {err('phone')}
            </label>
            <div className="field">
              <label className="field-label" htmlFor="new-password">Password</label>
              <PasswordInput id="new-password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={setPassword} invalid={Boolean(errors.password)} />
              <PasswordStrength password={password} />
              {err('password')}
            </div>
            <div className="field">
              <label className="field-label" htmlFor="confirm-password">Confirm password</label>
              <PasswordInput id="confirm-password" autoComplete="new-password" placeholder="Repeat your password" value={confirm} onChange={setConfirm} invalid={Boolean(errors.confirm)} />
              {err('confirm')}
            </div>
            <label className="checkbox">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>I agree to Trovia&apos;s <Link href="/features#faq">Terms of Service</Link> and <Link href="/features#faq">Privacy Policy</Link>.</span>
            </label>
            {err('terms')}
            <button className="btn btn-primary btn-lg btn-block">Continue <ArrowRight /></button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={(e) => { e.preventDefault(); submit(false) }}>
          <span className="auth-eyebrow">Step 3 of 3</span>
          <h1 className="auth-title">Where are you based?</h1>
          <p className="auth-sub">
            {accountType === 'CLIENT'
              ? 'Your location helps us show pros who can reach you.'
              : 'Verified location unlocks jobs near you and boosts your trust score.'}
          </p>
          <div className="auth-form">
            <FormAlert>{submitError}</FormAlert>
            <LocationSelector value={location} onChange={setLocation} copy={LOCATION_COPY} />
            <button className="btn btn-primary btn-lg btn-block" disabled={loading || (!location.communityId && !location.address?.trim())}>
              {loading ? <><Loader2 className="spin" /> Creating account…</> : <>Create account <ArrowRight /></>}
            </button>
            <button type="button" className="btn btn-ghost btn-block" disabled={loading} onClick={() => submit(true)}>
              Skip for now, I&apos;ll add it later
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
