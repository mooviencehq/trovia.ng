'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, ClipboardList, Droplets, Hammer,
  Lock, MapPin, MessageCircle, Search, ShieldCheck, Sparkles, Star, Wallet, Wrench, Zap, Leaf, Scissors,
  Truck, Camera,
} from 'lucide-react'
import { DualCta, Faq, COMMON_FAQ, MarketingFrame } from '@/components/marketing/chrome'
import { CountUp, Float, Reveal } from '@/components/marketing/motion'
import api from '@/lib/api'

type PublicStats = { workers: number; verifiedWorkers: number; clients: number; jobsCompleted: number; openJobs: number; statesCovered: number; averageRating: number | null; reviewCount: number; topStates: string[] }
type FeaturedWorker = { id: string; fullName: string; avatarUrl: string | null; headline: string | null; skills: string[]; averageRating: number; reviewCount: number; completedJobs: number; hourlyRate: number | null; location: string | null; locationVerified: boolean }
type PublicReview = { id: string; rating: number; comment: string; reviewer: string; reviewerAvatar: string | null; reviewerState: string | null; about: string; category: string | null }

/** Loads a public endpoint once; null until loaded (or if it fails, so sections simply stay hidden). */
function usePublic<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  useEffect(() => { api.get(path).then((d) => setData(d as T)).catch(() => setData(null)) }, [path])
  return data
}

const fmt = (n: number) => n.toLocaleString('en-NG')

const CATEGORIES = [
  { name: 'Electrical', text: 'Wiring, sockets, inverters & solar', img: '/images/site/electrician-at-work.jpg', alt: 'Electrician repairing a fuse box' },
  { name: 'Plumbing', text: 'Leaks, pipes, pumps & fittings', img: '/images/worker-plumber.jpg', alt: 'Plumber fixing a bathroom sink' },
  { name: 'Carpentry', text: 'Cabinets, doors, roofing & furniture', img: '/images/site/carpentry-site.jpg', alt: 'Carpenter measuring timber' },
  { name: 'Cleaning', text: 'Homes, offices & post-build', img: '/images/site/home-cleaning.jpg', alt: 'Cleaner wiping a window' },
  { name: 'Painting', text: 'Interior & exterior finishes', img: '/images/site/paint-roller.jpg', alt: 'Paint roller on a wall' },
  { name: 'Auto repair', text: 'Servicing, diagnostics & oil', img: '/images/site/auto-mechanic.jpg', alt: 'Mechanic pouring engine oil' },
]

const MORE = [
  { name: 'Tiling', Icon: Wrench }, { name: 'AC repair', Icon: Zap }, { name: 'Gardening', Icon: Leaf }, { name: 'Tailoring', Icon: Scissors },
  { name: 'Moving', Icon: Truck }, { name: 'Photography', Icon: Camera }, { name: 'Water & borehole', Icon: Droplets }, { name: 'Welding', Icon: Hammer },
]

const FLOWS = {
  hire: {
    label: 'I’m hiring', Icon: BriefcaseBusiness, img: '/images/site/kitchen.jpg', alt: 'A bright, newly fitted kitchen',
    float: { title: 'Kitchen cabinets installed', sub: 'Paid from escrow · 5★ review left' },
    steps: [
      ['Post what you need', 'Describe the job, set a budget and pin your location. It takes about two minutes.'],
      ['Compare verified pros', 'See nearby applicants with ratings, badges, portfolios and clear quotes.'],
      ['Pay safely, rate fairly', 'Fund the job into escrow. Release payment when you’re happy, then leave a review.'],
    ],
  },
  work: {
    label: 'I’m a pro', Icon: Hammer, img: '/images/worker-carpenter.jpg', alt: 'A carpenter at work in a workshop',
    float: { title: 'Payment released', sub: 'Straight to your wallet · Withdraw any time' },
    steps: [
      ['Build a verified profile', 'Add your skills, experience and best work. Verify your phone, ID and location to stand out.'],
      ['Get matched to nearby jobs', 'Smart alerts surface work in your community, so you spend less time travelling.'],
      ['Get paid on completion', 'Payment is secured before you start and released to your wallet when the job is done.'],
    ],
  },
} as const

const TRUST = [
  { Icon: BadgeCheck, title: 'Verified identities', text: 'One-time codes on every sign-up, plus ID, address and skill badges for pros.' },
  { Icon: Lock, title: 'Escrow payments', text: 'Money is held securely and only released when the job is marked complete.' },
  { Icon: MapPin, title: 'Real local matching', text: 'State, LGA, ward and community-level matching, confirmed with GPS.' },
  { Icon: Star, title: 'Honest reviews', text: 'Only clients who completed a job can review it, so ratings mean something.' },
]

function Stars({ count = 5 }: { count?: number }) {
  return <span className="stars" aria-label={`${count} out of 5`}>{Array.from({ length: count }, (_, i) => <Star key={i} />)}</span>
}

export function LandingPage() {
  const router = useRouter()
  const [flow, setFlow] = useState<keyof typeof FLOWS>('hire')
  const [service, setService] = useState('')
  const [where, setWhere] = useState('')
  const f = FLOWS[flow]
  const stats = usePublic<PublicStats>('/public/stats')
  const pros = usePublic<FeaturedWorker[]>('/public/featured-workers?limit=3')
  const reviews = usePublic<PublicReview[]>('/public/reviews?limit=3')
  const statItems = stats ? [
    { value: fmt(stats.verifiedWorkers || stats.workers), label: stats.verifiedWorkers ? 'Verified professionals' : 'Professionals', show: stats.workers > 0 },
    { value: fmt(stats.jobsCompleted), label: 'Jobs completed', show: stats.jobsCompleted > 0 },
    { value: fmt(stats.statesCovered), label: stats.statesCovered === 1 ? 'State covered' : 'States covered', show: stats.statesCovered > 0 },
    { value: stats.averageRating ? `${stats.averageRating.toFixed(1)}/5` : '', label: 'Average job rating', show: !!stats.averageRating },
  ].filter((x) => x.show) : []

  const search = (e: FormEvent) => {
    e.preventDefault()
    const q = new URLSearchParams({ as: 'client', ...(service.trim() ? { service: service.trim() } : {}), ...(where.trim() ? { where: where.trim() } : {}) })
    router.push(`/register?${q}`)
  }

  return (
    <MarketingFrame>
      {/* HERO */}
      <section className="mk-hero">
        <div className="mk-wrap mk-hero-grid">
          <div>
            <Reveal><span className="mk-kicker"><i /> Nigeria&apos;s trusted local services marketplace</span></Reveal>
            <Reveal delay={0.06}>
              <h1 className="mk-h1">
                Good work starts with{' '}
                <em>
                  the right people
                  <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden><path d="M2 14 C 80 4, 220 4, 298 12" stroke="currentColor" strokeWidth="10" fill="none" strokeLinecap="round" /></svg>
                </em>.
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mk-lead">Hire skilled, verified artisans near you, or turn your craft into a thriving business. Every pro is checked and every payment protected.</p>
            </Reveal>
            <Reveal delay={0.18}>
              <form className="mk-search" onSubmit={search} role="search">
                <label><Search aria-hidden /><input placeholder="What do you need done?" aria-label="Service" value={service} onChange={(e) => setService(e.target.value)} /></label>
                <label><MapPin aria-hidden /><input placeholder="Your area, e.g. Ikeja" aria-label="Location" value={where} onChange={(e) => setWhere(e.target.value)} /></label>
                <button className="btn btn-primary">Find a pro <ArrowRight /></button>
              </form>
              <div className="mk-popular">
                <span>Popular:</span>
                {['Electrician', 'Plumber', 'Cleaner', 'Carpenter'].map((p) => <Link key={p} href="/register?as=client">{p}</Link>)}
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mk-proof">
                <div className="mk-avatars">
                  <img src="/images/site/portrait-amaka.jpg" alt="" />
                  <img src="/images/worker-electrician.jpg" alt="" />
                  <img src="/images/site/portrait-funke.jpg" alt="" />
                  <img src="/images/worker-plumber.jpg" alt="" />
                </div>
                <div>
                  {stats?.reviewCount ? (
                    <>
                      <b><Star /><Star /><Star /><Star /><Star /> {stats.averageRating?.toFixed(1)}/5</b>
                      <small>from {fmt(stats.reviewCount)} verified {stats.reviewCount === 1 ? 'review' : 'reviews'}</small>
                    </>
                  ) : (
                    <>
                      <b><BadgeCheck /> Verified local pros</b>
                      <small>Reviews only from completed, paid jobs</small>
                    </>
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          <motion.div className="mk-collage" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="mk-collage-main"><img src="/images/site/electrician-at-work.jpg" alt="An electrician in a hard hat repairing a fuse box" /></div>
            <div className="mk-collage-side"><img src="/images/worker-plumber.jpg" alt="A smiling plumber fixing a sink" /></div>
            <Float className="mk-float f1" delay={0.5}>
              <span className="mk-float-icon"><ShieldCheck /></span>
              <span><b>ID & location verified</b><small>Background-checked pro</small></span>
            </Float>
            <Float className="mk-float f2" delay={0.8} distance={8}>
              <span className="mk-float-icon solid"><Sparkles /></span>
              <span><b>12 pros near you</b><small>Matched in 4 minutes</small></span>
            </Float>
            <Float className="mk-float f3" delay={1.1} distance={12}>
              <span><Stars /><b style={{ marginTop: 4 }}>“Neat, fast and fair.”</b><small>Tunde A. · Rewiring job</small></span>
            </Float>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="mk-section tight" style={{ paddingTop: 0 }}>
        <div className="mk-wrap">
          <Reveal>
            <div className="mk-stats" hidden={!statItems.length}>
              {statItems.map((s) => <div className="mk-stat" key={s.label}><b><CountUp value={s.value} /></b><span>{s.label}</span></div>)}
            </div>
          </Reveal>
          <div className="mk-cities">
            {(stats?.topStates?.length ? stats.topStates.slice(0, 7) : []).map((c) => <span key={c}><MapPin /> {c}</span>)}
            {stats && stats.statesCovered > 7 && <span style={{ color: 'var(--teal-700)' }}>+ {stats.statesCovered - 7} more</span>}
            {stats && !stats.topStates?.length && <span><MapPin /> Available in all 36 states and the FCT</span>}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mk-section mk-canvas">
        <div className="mk-wrap">
          <div className="mk-head">
            <Reveal>
              <span className="mk-kicker"><i /> A hand for every job</span>
              <h2 className="mk-h2">What do you <span>need done?</span></h2>
              <p className="mk-lead">From a dripping tap to a full rewire. Browse trusted pros in the trades Nigerians book most.</p>
            </Reveal>
            <Link href="/features" className="text-link">Explore all services <ArrowRight /></Link>
          </div>
          <div className="mk-cats">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.name} delay={i * 0.05} className="mk-cat">
                <Link href="/register?as=client" style={{ position: 'absolute', inset: 0 }} aria-label={`Hire for ${c.name}`}>
                  <img src={c.img} alt={c.alt} />
                  <div className="mk-cat-body">
                    <div><h3>{c.name}</h3><p>{c.text}</p></div>
                    <span className="mk-cat-arrow"><ArrowUpRight /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mk-chips">
            {MORE.map(({ name, Icon }) => <Link key={name} href="/register?as=client"><Icon /> {name}</Link>)}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mk-section" id="how">
        <div className="mk-wrap">
          <div className="mk-head mk-center">
            <Reveal>
              <span className="mk-kicker"><i /> Simple by design</span>
              <h2 className="mk-h2">From &ldquo;I need help&rdquo; to <span>all sorted.</span></h2>
              <p className="mk-lead">Two sides, one simple flow. Pick yours.</p>
            </Reveal>
            <LayoutGroup>
              <div className="mk-segment" role="tablist" aria-label="Choose a flow">
                {(Object.keys(FLOWS) as (keyof typeof FLOWS)[]).map((k) => {
                  const Icon = FLOWS[k].Icon
                  return (
                    <button key={k} role="tab" aria-selected={flow === k} onClick={() => setFlow(k)}>
                      {flow === k && <motion.span layoutId="seg" className="pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                      <Icon /> {FLOWS[k].label}
                    </button>
                  )
                })}
              </div>
            </LayoutGroup>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={flow} className="mk-steps-grid" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} style={{ marginTop: 0 }}>
              <div className="mk-steps">
                {f.steps.map(([t, d], i) => (
                  <div className="mk-step" key={t}>
                    <span className="mk-step-num">0{i + 1}</span>
                    <div><h3>{t}</h3><p>{d}</p></div>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                  <Link href={flow === 'hire' ? '/register?as=client' : '/register?as=worker'} className="btn btn-primary">{flow === 'hire' ? 'Post a job free' : 'Create your profile'} <ArrowRight /></Link>
                  <Link href="/how-it-works" className="btn btn-outline">See the full process</Link>
                </div>
              </div>
              <div className="mk-steps-visual">
                <img src={f.img} alt={f.alt} />
                <div className="mk-float">
                  <span className="mk-float-icon solid"><CheckCircle2 /></span>
                  <span><b>{f.float.title}</b><small>{f.float.sub}</small></span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* TRUST */}
      <section className="mk-section mk-dark" id="trust">
        <div className="mk-wrap">
          <div className="mk-split">
            <Reveal>
              <span className="mk-kicker"><i /> Trust, built in</span>
              <h2 className="mk-h2">Safety isn&apos;t a feature. <span>It&apos;s the foundation.</span></h2>
              <p className="mk-lead">Every layer of Trovia is designed so you can hire, or be hired, with confidence.</p>
              <ul className="mk-checks">
                <li><CheckCircle2 /><span><b>Two-step sign-up.</b> Every account confirms a one-time code before it can post or apply.</span></li>
                <li><CheckCircle2 /><span><b>Disputes handled by people.</b> Our team reviews evidence from both sides and resolves fairly.</span></li>
                <li><CheckCircle2 /><span><b>Your data stays yours.</b> Contact details are shared only after you agree to work together.</span></li>
              </ul>
              <Link href="/features#trust" className="btn btn-white">How we keep you safe <ArrowRight /></Link>
            </Reveal>
            <div className="mk-features" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {TRUST.map(({ Icon, title, text }, i) => (
                <Reveal key={title} delay={i * 0.08} className="mk-feature">
                  <span className="mk-feature-icon"><Icon /></span>
                  <h3 className="mk-h3">{title}</h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROS */}
      <section className="mk-section" hidden={!pros?.length}>
        <div className="mk-wrap">
          <div className="mk-head">
            <Reveal>
              <span className="mk-kicker"><i /> Featured pros</span>
              <h2 className="mk-h2">Top-rated people, <span>near you.</span></h2>
            </Reveal>
            <Link href="/register?as=client" className="text-link">Browse all pros <ArrowRight /></Link>
          </div>
          <div className="mk-pros">
            {(pros || []).map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08} as="article" className="mk-pro">
                <div className="mk-pro-img">
                  {p.avatarUrl ? <img src={p.avatarUrl} alt={`${p.fullName}${p.headline ? `, ${p.headline}` : ''}`} /> : <span className="mk-pro-initials" aria-hidden>{p.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>}
                  {p.locationVerified && <span className="mk-pro-badge"><BadgeCheck /> Verified location</span>}
                </div>
                <div className="mk-pro-body">
                  <div className="mk-pro-top">
                    <div><h3>{p.fullName}</h3><p className="mk-pro-skill">{p.headline || p.skills.join(', ') || 'Skilled professional'}</p></div>
                    <span className="mk-pro-rating"><Star /> {p.reviewCount ? p.averageRating.toFixed(1) : 'New'}</span>
                  </div>
                  <div className="mk-pro-meta">
                    {p.location && <span><MapPin /> {p.location}</span>}
                    <span><ClipboardList /> {p.completedJobs} {p.completedJobs === 1 ? 'job' : 'jobs'}</span>
                    {p.hourlyRate ? <b>₦{fmt(p.hourlyRate)}/hr</b> : null}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BUSINESSES */}
      <section className="mk-section mk-tint">
        <div className="mk-wrap mk-split reverse">
          <Reveal className="mk-split-media"><img src="/images/site/business-team.jpg" alt="Two colleagues high-fiving across a desk" /></Reveal>
          <Reveal delay={0.08}>
            <span className="mk-kicker"><i /> For businesses</span>
            <h2 className="mk-h2">Staff every site <span>from one dashboard.</span></h2>
            <p className="mk-lead">Property managers, contractors and facility teams use Trovia to post jobs in bulk, track progress and pay many pros at once.</p>
            <ul className="mk-checks">
              <li><Wallet /><span><b>One wallet, many jobs.</b> Fund once, release per milestone.</span></li>
              <li><MessageCircle /><span><b>Shortlist and chat</b> with applicants without sharing your number.</span></li>
              <li><ClipboardList /><span><b>Hiring history</b> and reviews for every worker you&apos;ve used.</span></li>
            </ul>
            <Link href="/pricing" className="btn btn-primary">See business plans <ArrowRight /></Link>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mk-section" hidden={!reviews?.length}>
        <div className="mk-wrap">
          <div className="mk-head mk-center">
            <Reveal>
              <span className="mk-kicker"><i /> Loved on both sides</span>
              <h2 className="mk-h2">People who get things done, <span>with Trovia.</span></h2>
            </Reveal>
          </div>
          <div className="mk-quotes">
            {(reviews || []).map((q, i) => (
              <Reveal key={q.id} delay={i * 0.08} className={`mk-quote ${i === 0 ? 'feature' : ''}`}>
                <Stars count={q.rating} />
                <blockquote>&ldquo;{q.comment}&rdquo;</blockquote>
                <figcaption>
                  {q.reviewerAvatar ? <img src={q.reviewerAvatar} alt="" /> : <span className="initials">{q.reviewer.slice(0, 1)}</span>}
                  <span><b>{q.reviewer}</b><small>{[q.category ? `Hired for ${q.category.toLowerCase()}` : 'Client', q.reviewerState].filter(Boolean).join(' · ')}</small></span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mk-section mk-canvas">
        <div className="mk-wrap mk-faq-grid">
          <Reveal>
            <span className="mk-kicker"><i /> FAQ</span>
            <h2 className="mk-h2">Questions, <span>answered.</span></h2>
            <p className="mk-lead">Can&apos;t find what you&apos;re looking for? Our help centre covers everything from verification to payouts.</p>
            <Link href="/features#faq" className="btn btn-outline" style={{ marginTop: 24 }}>Visit help centre</Link>
          </Reveal>
          <Reveal delay={0.08}><Faq items={COMMON_FAQ} /></Reveal>
        </div>
      </section>

      <DualCta />
    </MarketingFrame>
  )
}
