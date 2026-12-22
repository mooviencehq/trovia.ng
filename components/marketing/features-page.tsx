'use client'

import Link from 'next/link'
import {
  ArrowRight, BadgeCheck, Bell, CalendarDays, CheckCircle2, Filter, Globe, Lock, MapPin, MessageCircle, Scale,
  Search, ShieldCheck, Sparkles, Star, Wallet,
} from 'lucide-react'
import { COMMON_FAQ, DualCta, Faq, MarketingFrame } from './chrome'
import { Reveal } from './motion'

const PILLARS = [
  { Icon: Search, title: 'A better way to find your person', text: 'Search by skill, availability, reviews and distance. Your shortlist is always close by.' },
  { Icon: BadgeCheck, title: 'Know who you’re hiring', text: 'Phone and identity checks, skills, ratings and work history help you choose with confidence.' },
  { Icon: MessageCircle, title: 'Every detail in one place', text: 'Chat, share photos, agree on a budget and track work from the first hello to the final review.' },
  { Icon: Sparkles, title: 'A business that grows', text: 'Get discovered, manage requests and show off your work to the neighbourhood that needs it.' },
]

const TOOLS = [
  { Icon: Filter, title: 'Smart filters', text: 'Category, budget, rating, distance and availability.' },
  { Icon: Bell, title: 'Job alerts', text: 'Instant alerts for new work that matches your skills.' },
  { Icon: CalendarDays, title: 'Availability', text: 'Set working hours so clients book when you’re free.' },
  { Icon: Globe, title: 'External job feeds', text: 'Curated listings from Jobberman and Hot Nigerian Jobs.' },
  { Icon: Star, title: 'Portfolio & reviews', text: 'Photos of past work alongside verified ratings.' },
  { Icon: Scale, title: 'Fair disputes', text: 'A real team reviews evidence and resolves issues.' },
]

const FAQ_EXTRA: [string, string][] = [
  ['Is Trovia free to use?', 'Yes. Creating an account, browsing and applying to jobs is free on the Starter plan. Paid plans add more applications, featured placement and lower fees. See Pricing for details.'],
  ['What are the terms of service and privacy policy?', 'By creating an account you agree to use Trovia lawfully and honestly. We only use your data to run the marketplace and never sell it. Contact support for the full documents.'],
]

export function FeaturesPage() {
  return (
    <MarketingFrame>
      <section className="mk-page-hero">
        <div className="mk-wrap">
          <Reveal><span className="mk-kicker"><i /> Features</span></Reveal>
          <Reveal delay={0.06}><h1 className="mk-h1">Everything you need to find your <em>next great pro.</em></h1></Reveal>
          <Reveal delay={0.12}><p className="mk-lead">Local services without the uncertainty. Trovia makes it easy to discover trusted people, agree on the details and get great work done.</p></Reveal>
          <Reveal delay={0.18}>
            <div className="mk-page-hero-actions">
              <Link href="/register" className="btn btn-primary btn-xl">Get started free <ArrowRight /></Link>
              <Link href="/how-it-works" className="btn btn-outline btn-xl">See how it works</Link>
            </div>
          </Reveal>
          <Reveal delay={0.24} className="mk-hero-banner"><img src="/images/site/construction-crew.jpg" alt="Two construction workers in hi-vis vests on a building site" /></Reveal>
        </div>
      </section>

      <section className="mk-section tight">
        <div className="mk-wrap">
          <div className="mk-features">
            {PILLARS.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06} className="mk-feature">
                <span className="mk-feature-icon"><Icon /></span>
                <h3 className="mk-h3">{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section mk-canvas">
        <div className="mk-wrap mk-split">
          <Reveal className="mk-split-media"><img src="/images/site/phone-in-hand.jpg" alt="A person tapping on a smartphone" /></Reveal>
          <Reveal delay={0.08}>
            <span className="mk-kicker"><i /> For clients</span>
            <h2 className="mk-h2">Hire in minutes, <span>not days.</span></h2>
            <p className="mk-lead">Post once and let verified pros nearby come to you, with quotes you can compare side by side.</p>
            <ul className="mk-checks">
              <li><CheckCircle2 /><span><b>Location-aware matching</b> down to your ward and community.</span></li>
              <li><CheckCircle2 /><span><b>Shortlist, interview and hire</b> from one place.</span></li>
              <li><CheckCircle2 /><span><b>Escrow wallet</b> so you only pay for finished work.</span></li>
            </ul>
            <Link href="/register?as=client" className="btn btn-primary">Post a job <ArrowRight /></Link>
          </Reveal>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap mk-split reverse">
          <Reveal className="mk-split-media"><img src="/images/worker-electrician.jpg" alt="An electrician at work" /></Reveal>
          <Reveal delay={0.08}>
            <span className="mk-kicker"><i /> For professionals</span>
            <h2 className="mk-h2">Your skills deserve <span>to be found.</span></h2>
            <p className="mk-lead">A profile that works as hard as you do, with tools to win more jobs and get paid without chasing.</p>
            <ul className="mk-checks">
              <li><Wallet /><span><b>Guaranteed payment</b> held before you start.</span></li>
              <li><MapPin /><span><b>Jobs near you</b> so you spend less time and money travelling.</span></li>
              <li><Star /><span><b>Reviews that travel with you</b> and grow your trust score.</span></li>
            </ul>
            <Link href="/register?as=worker" className="btn btn-primary">Create your profile <ArrowRight /></Link>
          </Reveal>
        </div>
      </section>

      <section className="mk-section mk-canvas">
        <div className="mk-wrap">
          <div className="mk-head mk-center">
            <Reveal>
              <span className="mk-kicker"><i /> Toolkit</span>
              <h2 className="mk-h2">Small details, <span>big difference.</span></h2>
            </Reveal>
          </div>
          <div className="mk-features" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
            {TOOLS.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05} className="mk-feature">
                <span className="mk-feature-icon"><Icon /></span>
                <h3 className="mk-h3">{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section mk-dark" id="trust">
        <div className="mk-wrap">
          <div className="mk-head mk-center">
            <Reveal>
              <span className="mk-kicker"><i /> Trust & safety</span>
              <h2 className="mk-h2">Protection at <span>every step.</span></h2>
              <p className="mk-lead">From the moment you sign up to the moment you get paid.</p>
            </Reveal>
          </div>
          <div className="mk-features">
            {[
              { Icon: ShieldCheck, title: 'Verified sign-up', text: 'A 6-digit code confirms every new account’s email or phone before it can post or apply.' },
              { Icon: BadgeCheck, title: 'Trust badges', text: 'ID, address, skill and business checks, each displayed on the profile.' },
              { Icon: Lock, title: 'Secure sessions', text: 'Encrypted sessions, and a password reset signs you out everywhere else.' },
              { Icon: Scale, title: 'Dispute resolution', text: 'Escrowed funds stay put until a fair outcome is reached.' },
            ].map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06} className="mk-feature">
                <span className="mk-feature-icon"><Icon /></span>
                <h3 className="mk-h3">{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section" id="faq">
        <div className="mk-wrap mk-faq-grid">
          <Reveal>
            <span className="mk-kicker"><i /> Help centre</span>
            <h2 className="mk-h2">Frequently asked <span>questions.</span></h2>
            <p className="mk-lead">Everything about accounts, verification, payments and safety.</p>
          </Reveal>
          <Reveal delay={0.08}><Faq items={[...COMMON_FAQ, ...FAQ_EXTRA]} /></Reveal>
        </div>
      </section>

      <DualCta />
    </MarketingFrame>
  )
}
