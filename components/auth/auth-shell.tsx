'use client'

import Link from 'next/link'
import { ReactNode, useEffect, useState } from 'react'
import api from '@/lib/api'
import { ShieldCheck } from 'lucide-react'

type Aside = {
  image: string
  alt: string
  pill: string
  title: ReactNode
  text: string
  /** Shows a real recent review. */
  quote?: boolean
  /** Shows live platform totals. */
  stats?: boolean
}

export const ASIDES: Record<'login' | 'register' | 'verify' | 'reset', Aside> = {
  login: {
    image: '/images/site/electrician-at-work.jpg',
    alt: 'An electrician in a hard hat repairing a wall-mounted fuse box',
    pill: 'Verified pros, near you',
    title: <>Welcome back to good work.</>,
    text: 'Pick up where you left off: your jobs, messages and payments are waiting.',
    quote: true,
  },
  register: {
    image: '/images/site/carpentry-site.jpg',
    alt: 'A carpenter in protective gear measuring timber on a workbench',
    pill: 'Free to join',
    title: <>Local talent. Real impact.</>,
    text: 'Join thousands of skilled people and the clients who need them, right around the corner.',
    stats: true,
  },
  verify: {
    image: '/images/worker-plumber.jpg',
    alt: 'A smiling plumber fixing a bathroom sink',
    pill: 'Trust, built in',
    title: <>One quick check, then you&apos;re in.</>,
    text: 'Verifying your contact details keeps fake accounts out and keeps everyone on Trovia safe.',
  },
  reset: {
    image: '/images/site/home-cleaning.jpg',
    alt: 'A cleaner in gloves and goggles wiping a window',
    pill: 'Account security',
    title: <>Back in, safely.</>,
    text: 'We will send a one-time code to confirm it is really you before you choose a new password.',
  },
}

export function AuthShell({
  aside,
  topRight,
  children,
}: {
  aside: keyof typeof ASIDES
  topRight?: ReactNode
  children: ReactNode
}) {
  const a = ASIDES[aside]
  const [quote, setQuote] = useState<any>(null)
  const [stats, setStats] = useState<{ value: string; label: string }[]>([])
  useEffect(() => {
    if (a.quote) api.get('/public/reviews?limit=1').then((r: any) => setQuote(r?.[0] || null)).catch(() => {})
    if (a.stats) api.get('/public/stats').then((d: any) => {
      const f = (n: number) => n.toLocaleString('en-NG')
      setStats([
        d.workers > 0 && { value: f(d.verifiedWorkers || d.workers), label: d.verifiedWorkers ? 'Verified pros' : 'Pros' },
        d.jobsCompleted > 0 && { value: f(d.jobsCompleted), label: 'Jobs completed' },
        d.averageRating && { value: `${Number(d.averageRating).toFixed(1)}/5`, label: 'Average rating' },
      ].filter(Boolean) as any)
    }).catch(() => {})
  }, [a.quote, a.stats])

  // Phones: make room for the on-screen keyboard and bring the active field into view.
  useEffect(() => {
    const vv = window.visualViewport
    const root = document.documentElement
    const update = () => {
      if (!vv) return
      const inset = Math.max(0, window.innerHeight - vv.height - (vv.offsetTop || 0))
      root.style.setProperty('--kb-inset', `${Math.round(inset)}px`)
    }
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null
      if (!el) return
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
      window.setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
    }
    vv?.addEventListener('resize', update)
    vv?.addEventListener('scroll', update)
    document.addEventListener('focusin', onFocus)
    update()
    return () => {
      vv?.removeEventListener('resize', update)
      vv?.removeEventListener('scroll', update)
      document.removeEventListener('focusin', onFocus)
      root.style.removeProperty('--kb-inset')
    }
  }, [])

  return (
    <main className="auth-shell">
      <section className="auth-main">
        <div className="auth-top">
          <Link href="/" className="brand" aria-label="Trovia home">
            <img src="/logo.png" alt="" className="brand-logo" />
            <span>Trovia</span>
          </Link>
          {topRight && <div className="auth-top-link">{topRight}</div>}
        </div>
        <div className="auth-body">
          <div className="auth-panel">{children}</div>
        </div>
        <div className="auth-foot">
          <span>© {new Date().getFullYear()} Trovia Technologies</span>
          <span style={{ display: 'flex', gap: 16 }}>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/features#faq">Help</Link>
          </span>
        </div>
      </section>

      <aside className="auth-aside" aria-hidden={false}>
        <img src={a.image} alt={a.alt} className="auth-aside-img" />
        <div className="auth-aside-content">
          <span className="auth-aside-pill"><ShieldCheck /> {a.pill}</span>
          <h2>{a.title}</h2>
          <p>{a.text}</p>
          {quote && (
            <figure className="auth-aside-quote">
              <blockquote>&ldquo;{quote.comment}&rdquo;</blockquote>
              <figcaption>
                {quote.reviewerAvatar ? <img src={quote.reviewerAvatar} alt="" /> : <span className="auth-quote-initial">{quote.reviewer.slice(0, 1)}</span>}
                <span><b>{quote.reviewer}</b><small>{[quote.category, quote.reviewerState].filter(Boolean).join(' · ') || 'Trovia client'}</small></span>
              </figcaption>
            </figure>
          )}
          {stats.length > 0 && (
            <div className="auth-aside-stats">
              {stats.map((s) => (
                <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </main>
  )
}

export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="auth-step-dots" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i === current ? 'on' : i < current ? 'done' : ''} />
      ))}
    </div>
  )
}
