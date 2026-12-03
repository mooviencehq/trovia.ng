'use client'

import Link from 'next/link'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useState } from 'react'

export function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <img src="/logo.png" alt="Trovia" className="brand-logo" /> <span>Trovia</span>
      </Link>
      <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X /> : <Menu />}
      </button>
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'}>
        <Link href="/features">Find a pro</Link>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/pricing">For businesses</Link>
        <Link href="/features">Explore services</Link>
      </nav>
      <div className="header-actions">
        <Link href="/login" className="login-link">Log in</Link>
        <Link href="/register" className="button button-primary button-small">Get started <ArrowRight /></Link>
      </div>
    </header>
  )
}
