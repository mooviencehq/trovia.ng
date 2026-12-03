'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, MapPin, Menu, ShieldCheck, Sparkles, Star, Wrench, X } from 'lucide-react'
import { useState } from 'react'

const categories = ['Home services', 'Skilled trades', 'Creative work', 'Professional help', 'Moving & delivery', 'Care & wellness']

const workers = [
  { name: 'Emeka Okafor', skill: 'Master Carpenter', rating: 4.9, jobs: 124, location: 'Lagos', rate: '₦8,500/hr', image: '/images/worker-carpenter.jpg' },
  { name: 'Amina Bello', skill: 'Licensed Electrician', rating: 5.0, jobs: 98, location: 'Abuja', rate: '₦9,000/hr', image: '/images/worker-electrician.jpg' },
  { name: 'Chidi Nwosu', skill: 'Expert Plumber', rating: 4.8, jobs: 76, location: 'Port Harcourt', rate: '₦7,500/hr', image: '/images/worker-plumber.jpg' },
]

const testimonials = [
  { name: 'Tunde A.', text: 'Found a great carpenter in under 10 minutes. Work was flawless.', rating: 5 },
  { name: 'Ngozi M.', text: 'Trovia made hiring a plumber stress-free. Verified and reliable.', rating: 5 },
  { name: 'Kemi O.', text: 'As an artisan, my bookings doubled in the first month.', rating: 5 },
]

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <main className="min-h-screen overflow-hidden bg-background text-foreground">
    <header className="site-header"><Link href="/" className="brand"><img src="/logo.png" alt="Trovia" className="brand-logo" /> <span>Trovia</span></Link><button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button><nav className={menuOpen ? 'main-nav open' : 'main-nav'}><Link href="/features">Find a pro</Link><Link href="/how-it-works">How it works</Link><Link href="/pricing">For businesses</Link><Link href="/features">Explore services</Link></nav><div className="header-actions"><Link href="/login" className="login-link">Log in</Link><Link href="/login" className="button button-primary button-small">Get started <ArrowRight /></Link></div></header>
    <section className="hero-section"><div className="hero-copy"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className="eyebrow"><span className="eyebrow-dot" /> Nigeria&apos;s trusted local services marketplace</motion.div><motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08, duration: .55 }}>Good work starts<br />with <span>the right people.</span></motion.h1><p className="hero-description">Find skilled, verified artisans around you. Or turn your craft into a thriving business, one great job at a time.</p><div className="hero-actions"><Link href="/login" className="button button-primary">Find your person <ArrowRight /></Link><Link href="/how-it-works" className="text-link">I&apos;m a skilled professional <ArrowUpRight /></Link></div><div className="trust-line"><div className="avatar-stack"><span>AO</span><span>MK</span><span>TN</span><span>+2k</span></div><div><div className="stars">★★★★★ <b>4.9/5</b></div><small>Trusted by 12,000+ Nigerians</small></div></div></div>
    <div className="hero-visual"><div className="visual-glow"/><div className="hero-image-frame"><div className="workshop-art"><div className="art-sun"/><div className="art-wall"/><div className="art-window"><i/><i/><i/><i/></div><div className="art-shelf"/><div className="art-worker"><div className="worker-head"/><div className="worker-body"/><div className="worker-arm"/></div><div className="art-workbench"><div/><div/><div/></div><div className="art-toolbox"><span/><span/><span/></div></div><div className="image-caption"><span className="caption-icon"><ShieldCheck /></span><span><b>Every pro, verified</b><small>Real skills. Real reviews.</small></span><span className="caption-check"><Check /></span></div></div><motion.div className="floating-card match-card" animate={{ y: [0, -7, 0] }} transition={{ duration: 4, repeat: Infinity }}><div className="match-icon"><Sparkles /></div><div><b>Your perfect match</b><small>3 skilled pros nearby</small></div><ArrowUpRight /></motion.div><motion.div className="floating-card rating-card" animate={{ y: [0, 6, 0] }} transition={{ duration: 4.5, repeat: Infinity }}><span className="rating-star"><Star fill="currentColor" /></span><div><b>4.98 <span>★★★★★</span></b><small>Average pro rating</small></div></motion.div></div>
    <div className="hero-bottom"><span>BUILT FOR YOUR NEIGHBOURHOOD</span><div><span><MapPin /> Lagos</span><span><MapPin /> Abuja</span><span><MapPin /> Port Harcourt</span><span className="more-cities">+ 20 cities</span></div></div></section>

    <section className="section-wrap" style={{ padding: '70px 20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, textAlign: 'center' }}>
        {[
          { label: 'Verified pros', value: '12,000+' },
          { label: 'Jobs completed', value: '48,000+' },
          { label: 'Cities covered', value: '20+' },
          { label: 'Avg. rating', value: '4.9/5' },
        ].map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .4 }} style={{ padding: 18, border: '1px solid var(--line)', borderRadius: 14, background: '#fff' }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--primary)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>

    <section className="section-wrap" style={{ padding: '20px 20px 70px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18 }}>
        <div><span className="section-kicker">FEATURED PROS</span><h2 style={{ fontSize: 28, letterSpacing: -1, margin: '6px 0 0' }}>Top-rated professionals near you</h2></div>
        <Link href="/features" className="text-link">View all <ArrowRight /></Link>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {workers.map((w, i) => (
          <motion.article key={w.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08, duration: .45 }} style={{ border: '1px solid var(--line)', borderRadius: 16, overflow: 'hidden', background: '#fff' }}>
            <div style={{ position: 'relative', height: 200 }}>
              <Image src={w.image} alt={w.name} fill style={{ objectFit: 'cover' }} sizes="(max-width:760px) 100vw, 33vw" priority={i === 0} />
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 15 }}>{w.name}</b>
                <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>★ {w.rating}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted-foreground)', marginTop: 2 }}>{w.skill}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, fontSize: 12 }}>
                <span style={{ color: 'var(--muted-foreground)' }}><MapPin size={12} /> {w.location}</span>
                <span style={{ fontWeight: 600 }}>{w.rate}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <Link href="/login" className="button button-outline button-small" style={{ width: '100%' }}>View profile <ArrowRight size={13} /></Link>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>

    <section className="category-section section-wrap"><div className="section-heading"><div><span className="section-kicker">A HAND FOR EVERY JOB</span><h2>What do you need done?</h2></div><Link href="/features" className="text-link">Browse all services <ArrowRight /></Link></div><div className="category-grid">{categories.map((name, i) => <Link className="category-tile" href="/features" key={name}><span className={`category-symbol symbol-${i}`}><BriefcaseBusiness /></span><span><b>{name}</b><small>{[124, 86, 53, 71, 38, 42][i]}+ pros near you</small></span><ArrowUpRight /></Link>)}</div></section>

    <section className="how-section"><div className="section-wrap how-inner"><div className="how-intro"><span className="section-kicker">SIMPLE BY DESIGN</span><h2>From &ldquo;I need help&rdquo; to <span>all sorted.</span></h2><p>No endless searching. No guesswork. Just good people, great work, right around the corner.</p><Link href="/how-it-works" className="button button-primary">See how it works <ArrowRight /></Link></div><div className="steps-list"><article><span className="step-icon"><MapPin /></span><div><h3>Tell us what you need</h3><p>Post a job in minutes. Add your location and we&apos;ll find skilled people close by.</p></div></article><article><span className="step-icon"><ShieldCheck /></span><div><h3>Meet trusted local pros</h3><p>Browse verified profiles, real reviews, and clear quotes before you choose.</p></div></article><article><span className="step-icon"><Check /></span><div><h3>Get it done, together</h3><p>Chat, agree on details, and leave a review when the work is complete.</p></div></article></div></div></section>

    <section className="section-wrap" style={{ padding: '20px 20px 70px' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <span className="section-kicker">TESTIMONIALS</span>
        <h2 style={{ fontSize: 28, letterSpacing: -1, margin: '6px 0 0' }}>Loved by clients and pros</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {testimonials.map((t, i) => (
          <motion.div key={t.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08, duration: .4 }} style={{ border: '1px solid var(--line)', borderRadius: 16, padding: 20, background: '#fff' }}>
            <div style={{ color: 'var(--primary)', marginBottom: 8 }}>{'★'.repeat(t.rating)}</div>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--muted-foreground)', margin: '0 0 12px' }}>&ldquo;{t.text}&rdquo;</p>
            <b style={{ fontSize: 13 }}>{t.name}</b>
          </motion.div>
        ))}
      </div>
    </section>

    <section className="cta-band section-wrap"><div><span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>Your skills deserve to be found.</h2><p>Join thousands of local professionals growing their business on Trovia.</p></div><Link href="/login" className="button button-white">Create your free profile <ArrowRight /></Link><div className="cta-stamp"><Wrench /></div></section>
    <footer className="site-footer"><Link href="/" className="brand"><img src="/logo.png" alt="Trovia" className="brand-logo" /> <span>Trovia</span></Link><span>Local talent. Real impact.</span><div><Link href="/features">Services</Link><Link href="/pricing">Pricing</Link><Link href="/login">Sign in</Link></div><small>© 2025 Trovia Technologies</small></footer>
  </main>
}
