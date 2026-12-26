'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BriefcaseBusiness, Hammer, Menu, Plus, X } from 'lucide-react'
import { useAppSelector, useAuthHydrated } from '@/lib/redux/store'
import { getAccessToken, homePathFor } from '@/lib/auth/session'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/showcase', label: 'Showcase' },
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
]

/** Signed-in visitors get a "Go to dashboard" button instead of sign-up. */
function useDashboardHref() {
  const hydrated = useAuthHydrated()
  const user = useAppSelector((s) => s.auth.user)
  const [href, setHref] = useState<string | null>(null)
  useEffect(() => {
    setHref(hydrated && user && getAccessToken() ? homePathFor(user.accountType) : null)
  }, [hydrated, user])
  return href
}

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const dashboard = useDashboardHref()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <header className={`mk-header ${scrolled || open ? 'scrolled' : ''}`}>
      <div className="mk-wrap mk-header-inner">
        <Link href="/" className="brand" aria-label="Trovia home"><img src="/logo.png" alt="" className="brand-logo" /><span>Trovia</span></Link>
        <nav className="mk-nav" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="mk-header-cta">
          {dashboard ? (
            <Link href={dashboard} className="btn btn-primary btn-sm">Go to dashboard <ArrowRight /></Link>
          ) : (
            <>
              <Link href="/login" className="mk-signin">Sign in</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Get started <ArrowRight /></Link>
            </>
          )}
        </div>
        <button className="mk-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open ? (
        <>
          <div className="mk-mobile-backdrop" onClick={() => setOpen(false)} />
          <nav className="mk-mobile" aria-label="Mobile">
            {LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            {dashboard ? (
              <Link href={dashboard} className="btn btn-primary btn-block">Go to dashboard <ArrowRight /></Link>
            ) : (
              <>
                <Link href="/register" className="btn btn-primary btn-block">Create free account <ArrowRight /></Link>
                <Link href="/login" className="btn btn-outline btn-block">Sign in</Link>
              </>
            )}
          </nav>
        </>
      ) : null}
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="mk-footer">
      <div className="mk-wrap">
        <div className="mk-footer-grid">
          <div>
            <Link href="/" className="brand"><img src="/logo.png" alt="" className="brand-logo" /><span>Trovia</span></Link>
            <p>Nigeria&apos;s local services marketplace. Verified artisans and professionals, right around the corner.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/register" className="btn btn-primary btn-sm">Create free account <ArrowRight /></Link>
              <Link href="/login" className="btn btn-glass btn-sm">Sign in</Link>
            </div>
          </div>
          <div>
            <h4>For clients</h4>
            <ul>
              <li><Link href="/register">Post a job</Link></li>
              <li><Link href="/features">Find a pro</Link></li>
              <li><Link href="/how-it-works">How hiring works</Link></li>
              <li><Link href="/pricing">Business plans</Link></li>
            </ul>
          </div>
          <div>
            <h4>For pros</h4>
            <ul>
              <li><Link href="/register">Create a profile</Link></li>
              <li><Link href="/how-it-works#working">Find work nearby</Link></li>
              <li><Link href="/pricing">Professional plan</Link></li>
              <li><Link href="/features#trust">Get verified</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/features#faq">Help centre</Link></li>
              <li><Link href="/features#trust">Trust & safety</Link></li>
              <li><Link href="/login">Sign in</Link></li>
              <li><Link href="/register">Get started</Link></li>
            </ul>
          </div>
        </div>
        <div className="mk-footer-bottom">
          <span>© {new Date().getFullYear()} Trovia Technologies. All rights reserved.</span>
          <span>Local talent. Real impact.</span>
        </div>
      </div>
    </footer>
  )
}

export function MarketingFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mk">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  )
}

/** Shared closing call-to-action with separate paths for clients and pros. */
export function DualCta({ title = <>Ready when <span style={{ color: 'var(--teal-200)' }}>you are.</span></>, text = 'Join free in under two minutes. Verify your account with a one-time code and you’re in.' }: { title?: ReactNode; text?: string }) {
  return (
    <section className="mk-section tight">
      <div className="mk-wrap">
        <div className="mk-cta">
          <div>
            <span className="mk-kicker" style={{ background: 'rgba(255,255,255,.12)', color: 'var(--teal-100)' }}><i /> Get started</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="mk-cta-actions">
            <Link href="/register" className="mk-cta-card">
              <span className="icon"><BriefcaseBusiness /></span>
              <span><b>I want to hire</b><small>Post a job and get matched with local pros</small></span>
              <ArrowRight />
            </Link>
            <Link href="/register" className="mk-cta-card">
              <span className="icon"><Hammer /></span>
              <span><b>I want to work</b><small>Build a verified profile and find jobs nearby</small></span>
              <ArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Faq({ items, id }: { items: [string, string][]; id?: string }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="mk-faq" id={id}>
      {items.map(([q, a], i) => (
        <div className="mk-faq-item" key={q} data-open={open === i}>
          <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            {q}<Plus />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                <p>{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

export const COMMON_FAQ: [string, string][] = [
  ['How does Trovia verify professionals?', 'Every account confirms its email or phone with a one-time code. Pros can then verify their location, identity and skills. Each check adds a badge to their profile and raises their trust score.'],
  ['How do payments work?', 'Clients fund a job up front and Trovia holds the money in escrow. It is released to the professional only when the work is marked complete, so both sides are protected.'],
  ['Can I both hire and offer services?', 'Yes. Choose “Both” when you sign up. You get a worker workspace and a hiring workspace, and you can switch between them from the sidebar at any time.'],
  ['I forgot my password. What now?', 'Use “Forgot password?” on the sign-in page. We’ll send a 6-digit code to your email or phone; enter it, then choose a new password. Other devices are signed out automatically.'],
  ['Which cities are covered?', 'Lagos, Abuja and Port Harcourt today, plus 20+ other cities. Jobs are matched by state, LGA, ward and community, so you see work that’s actually nearby.'],
]
