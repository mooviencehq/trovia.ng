'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'

const steps = ['Personal information', 'Location verification', 'Skills & categories', 'Experience', 'Portfolio', 'Availability', 'Verification documents', 'Profile preview']

export default function OnboardingPage() {
  const router = useRouter()
  const [current, setCurrent] = useState(0)
  const [completed, setCompleted] = useState<number[]>([])

  const accountType = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('accountType') || 'worker' : 'worker'
  const dest = accountType === 'client' ? '/client/overview' : '/dashboard/overview'

  const next = () => {
    setCompleted((c) => (c.includes(current) ? c : [...c, current]))
    if (current < steps.length - 1) setCurrent(current + 1)
    else router.push(dest)
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f0fdfa', padding: '40px 20px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1 style={{ fontSize: 26, letterSpacing: '-1px', marginBottom: 6 }}>Complete your profile</h1>
        <p style={{ color: '#777382', fontSize: 13, marginBottom: 24 }}>Step {current + 1} of {steps.length}: {steps[current]}</p>
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {steps.map((_, i) => (
            <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= current ? '#26a69a' : '#ccece8' }} />
          ))}
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 14, padding: 24, minHeight: 260 }}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>{steps[current]}</h2>
          <p style={{ color: '#777382', fontSize: 12, marginBottom: 16 }}>Fill in the details for this step. This is a demo wizard; data is not persisted.</p>
          <div style={{ display: 'grid', gap: 12 }}>
            <input className="auth-input" placeholder={`${steps[current]} details...`} />
            <textarea className="auth-input" style={{ height: 90, padding: 12 }} placeholder="Additional notes..." />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18 }}>
          <button className="button button-outline button-small" onClick={() => current > 0 && setCurrent(current - 1)} disabled={current === 0}>Back</button>
          <button className="button button-primary button-small" onClick={next}>
            {current === steps.length - 1 ? 'Finish' : 'Continue'} <ArrowRight />
          </button>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {steps.map((s, i) => (
            <span key={s} style={{ fontSize: 10, padding: '4px 8px', borderRadius: 6, background: completed.includes(i) ? '#e8f7ee' : '#e0f2f1', color: completed.includes(i) ? '#1f7a45' : '#777382', display: 'flex', alignItems: 'center', gap: 4 }}>
              {completed.includes(i) && <Check size={10} />} {s}
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}