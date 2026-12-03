'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, EyeOff, MapPin, ShieldCheck, Wrench } from 'lucide-react'
import { LocationSelector } from './location-selector'

export function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState<'details' | 'location' | 'otp' | 'done'>('details')
  const [showPassword, setShowPassword] = useState(false)
  const [accountType, setAccountType] = useState('worker')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [locationVerified, setLocationVerified] = useState(false)

  return (
    <main className="auth-layout">
      <section className="auth-form-side">
        <Link href="/" className="brand auth-brand">
          <img src="/logo.png" alt="Trovia" className="brand-logo" /> <span>Trovia</span>
        </Link>
        <div className="auth-card">
          <div className="auth-progress">
            <span className={step === 'details' ? 'current' : ''} />
            <span className={step === 'location' ? 'current' : ''} />
            <span className={step === 'otp' ? 'current' : ''} />
            <span className={step === 'done' ? 'current' : ''} />
          </div>

          {step === 'details' && (
            <>
              <span className="auth-kicker">CREATE ACCOUNT</span>
              <h1>Join Trovia.</h1>
              <p className="auth-lead">Create your account to find work or hire trusted professionals.</p>
              <label className="auth-label">Full name</label>
              <input className="auth-input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" />
              <label className="auth-label">Email address</label>
              <input className="auth-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
              <label className="auth-label">Phone number</label>
              <input className="auth-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." />
              <label className="auth-label">Password</label>
              <div className="password-wrap">
                <input className="auth-input" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</button>
              </div>
              <label className="auth-label">Confirm password</label>
              <input className="auth-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" />

              <div className="auth-role" style={{ marginTop: 14 }}>
                <label>Account type</label>
                <div style={{ position: 'relative', marginTop: 6 }}>
                  <select className="auth-input" value={accountType} onChange={(e) => setAccountType(e.target.value)} style={{ appearance: 'none', paddingRight: 32 }}>
                    <option value="worker">I want to find job</option>
                    <option value="client">I want to hire a worker</option>
                  </select>
                  <ChevronDown style={{ position: 'absolute', right: 12, top: 14, width: 15, color: '#777382', pointerEvents: 'none' }} />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, marginTop: 14, color: '#777382' }}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                I agree to the Terms of Service and Privacy Policy
              </label>

              <button className="button button-primary auth-submit" style={{ marginTop: 18 }} disabled={!fullName || !email || !phone || !password || password !== confirm || !terms} onClick={() => setStep('location')}>
                Continue <ArrowRight />
              </button>
              <p style={{ fontSize: 11, color: '#777382', marginTop: 12 }}>
                Already have an account? <Link href="/login" style={{ color: 'var(--purple)', fontWeight: 650 }}>Log in</Link>
              </p>
            </>
          )}

          {step === 'location' && (
            <>
              <button className="back-link" onClick={() => setStep('details')} style={{ background: 'transparent', border: 0, padding: 0, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--purple)', fontWeight: 650, fontSize: 12, marginBottom: 12 }}>
                <ArrowLeft /> Back
              </button>
              <span className="auth-kicker">LOCATION VERIFICATION</span>
              <h1>Verify your location.</h1>
              <p className="auth-lead">Location verification is required to see jobs near you.</p>
              <LocationSelector onVerify={setLocationVerified} />
              <button className="button button-primary auth-submit" style={{ marginTop: 18 }} disabled={!locationVerified} onClick={() => setStep('otp')}>
                Continue <ArrowRight />
              </button>
            </>
          )}

          {step === 'otp' && (
            <>
              <span className="auth-kicker">VERIFY PHONE</span>
              <h1>Check your phone.</h1>
              <p className="auth-lead">We sent a 6-digit code to <b>{phone || 'your phone'}</b>.</p>
              <div className="otp-fields" aria-label="6 digit verification code">
                {Array.from({ length: 6 }, (_, i) => (
                  <input key={i} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`} onChange={(e) => { if (e.target.value && e.target.nextElementSibling instanceof HTMLInputElement) e.target.nextElementSibling.focus() }} />
                ))}
              </div>
              <button className="button button-primary auth-submit" onClick={() => setStep('done')}>Verify <ArrowRight /></button>
              <p className="resend-code">Didn&apos;t get a code? <button onClick={() => {}}>Resend code</button> <span>· 00:30</span></p>
            </>
          )}

          {step === 'done' && (
            <div className="success-state">
              <div className="success-check"><Check /></div>
              <span className="auth-kicker">YOU&apos;RE ALL SET</span>
              <h1>Welcome to Trovia.</h1>
              <p className="auth-lead">Your account is created. Let&apos;s complete your profile.</p>
              <button className="button button-primary auth-submit" onClick={() => router.push(`/onboarding?accountType=${accountType}`)}>Continue to onboarding <ArrowRight /></button>
            </div>
          )}
        </div>
        <div className="auth-foot">
          <span>© 2025 Trovia</span>
          <Link href="/features">Need help?</Link>
        </div>
      </section>
      <aside className="auth-aside">
        <div className="aside-wash" />
        <div className="auth-aside-content">
          <span className="aside-pill"><ShieldCheck /> Trust, built in</span>
          <h2>Local talent.<br />Real impact.</h2>
          <p>We bring skilled people and the people who need them together. Safely, fairly, and right around the corner.</p>
        </div>
      </aside>
    </main>
  )
}