'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useAppSelector, useAuthHydrated } from '@/lib/redux/store'
import { getAccessToken } from '@/lib/auth/session'
import { useApi } from '@/lib/hooks'
import { FeedbackHost } from '@/components/app-ui'
import { LocationSettings, ProfileForm } from '@/components/account'
import { PortfolioEditor, SkillsEditor, WorkerProfileEditor, WorkerVerification } from '@/components/worker-profile'
import { ClientVerification, CompanyProfile } from '@/components/client-pages'

type Step = { key: string; title: string; hint: string; body: React.ReactNode; done?: (s: any) => boolean }

const WORKER_STEPS: Step[] = [
  { key: 'details', title: 'Your details', hint: 'Add a clear photo and check your contact details.', body: <ProfileForm />, done: (s) => !!s?.checklist?.find((c: any) => c.key === 'photo')?.done },
  { key: 'location', title: 'Location', hint: 'Choose your community and confirm it with GPS so nearby clients find you.', body: <LocationSettings />, done: (s) => !!s?.locationVerified },
  { key: 'skills', title: 'Skills', hint: 'Pick the work you do. Jobs are matched on these.', body: <SkillsEditor />, done: (s) => !!s?.checklist?.find((c: any) => c.key === 'skills')?.done },
  { key: 'about', title: 'About you', hint: 'A headline and short bio help clients choose you.', body: <WorkerProfileEditor section="about" />, done: (s) => !!s?.checklist?.find((c: any) => c.key === 'headline')?.done },
  { key: 'experience', title: 'Experience & rate', hint: 'Years of experience and your usual hourly rate.', body: <WorkerProfileEditor section="experience" /> },
  { key: 'availability', title: 'Availability', hint: 'Let clients know when you can take work.', body: <WorkerProfileEditor section="availability" /> },
  { key: 'portfolio', title: 'Portfolio', hint: 'Photos of past work make the biggest difference.', body: <PortfolioEditor />, done: (s) => !!s?.checklist?.find((c: any) => c.key === 'portfolio')?.done },
  { key: 'verify', title: 'Verification', hint: 'Upload your ID to earn the verified badge.', body: <WorkerVerification />, done: (s) => !!s?.checklist?.find((c: any) => c.key === 'id')?.done },
]

const CLIENT_STEPS: Step[] = [
  { key: 'details', title: 'Your details', hint: 'Your name, photo and contact details.', body: <ProfileForm /> },
  { key: 'location', title: 'Location', hint: 'Where your jobs usually are, so we show nearby pros.', body: <LocationSettings />, done: (s) => !!s?.locationVerified },
  { key: 'company', title: 'Employer profile', hint: 'Tell workers who they’ll be working for.', body: <CompanyProfile /> },
  { key: 'verify', title: 'Verification', hint: 'Verified employers get more and faster applications.', body: <ClientVerification /> },
]

/** Guided profile setup after sign-up. Every step saves straight to your account. */
export default function OnboardingPage() {
  const router = useRouter()
  const user = useAppSelector((s) => s.auth.user)
  const hydrated = useAuthHydrated()
  const [current, setCurrent] = useState(0)
  const [as, setAs] = useState<'worker' | 'client' | null>(null)

  useEffect(() => {
    if (!hydrated) return
    if (!user || !getAccessToken()) return router.replace('/login?next=/onboarding')
    if (user.accountType === 'ADMIN') return router.replace('/admin/overview')
    const asked = new URLSearchParams(window.location.search).get('as')
    if (user.accountType === 'CLIENT') setAs('client')
    else if (user.accountType === 'WORKER') setAs('worker')
    else setAs(asked === 'client' ? 'client' : 'worker')
  }, [hydrated, user, router])

  const stats = useApi<any>(user && as ? '/users/me/dashboard-stats' : null)
  if (!as) return null

  const steps = as === 'client' ? CLIENT_STEPS : WORKER_STEPS
  const step = steps[current]
  const home = as === 'client' ? '/client/overview' : '/dashboard/overview'
  const isDone = (s: Step) => !!s.done?.(stats.data)
  const go = (i: number) => { setCurrent(i); stats.reload(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <main className="onboarding">
      <FeedbackHost />
      <div className="onboarding-wrap">
        <header className="onboarding-head">
          <Link href="/" className="brand"><img src="/logo.png" alt="" className="brand-logo" /><span>Trovia</span></Link>
          <Link className="btn btn-ghost btn-sm" href={home}>Skip for now</Link>
        </header>

        <h1>{as === 'client' ? 'Set up your employer profile' : 'Set up your work profile'}</h1>
        <p className="muted">Step {current + 1} of {steps.length}. Everything saves as you go, and you can finish later from your dashboard.</p>

        <ol className="onboarding-steps" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button aria-current={i === current ? 'step' : undefined} data-done={isDone(s) || undefined} onClick={() => go(i)}>
                <span className="dot">{isDone(s) ? <Check /> : i + 1}</span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <section className="onboarding-card">
          <h2>{step.title}</h2>
          <p className="muted">{step.hint}</p>
          <div className="onboarding-body">{step.body}</div>
        </section>

        <div className="onboarding-nav">
          <button className="btn btn-outline" onClick={() => go(current - 1)} disabled={current === 0}><ArrowLeft /> Back</button>
          {current < steps.length - 1 ? (
            <button className="btn btn-primary" onClick={() => go(current + 1)}>Next <ArrowRight /></button>
          ) : (
            <button className="btn btn-primary" onClick={() => router.push(home)}>Go to dashboard <ArrowRight /></button>
          )}
        </div>
      </div>
    </main>
  )
}
