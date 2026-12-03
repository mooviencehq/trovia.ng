'use client'

import { useState } from 'react'
import { BookOpen, ChevronDown, CircleHelp, LifeBuoy, Mail, MessageCircle, Phone, Search } from 'lucide-react'

const faqs = [
  { q: 'How do I post a job?', a: 'Go to My jobs and click "Post a new job". Fill in title, budget, location and skills. Your job goes live instantly.' },
  { q: 'How are payments protected?', a: 'All payments are held in escrow until the job is marked complete. Funds release only after confirmation.' },
  { q: 'How do I get verified?', a: 'Submit your NIN and email verification on your profile. Verified artisans get a badge and more job invites.' },
  { q: 'What if there is a dispute?', a: 'Open a dispute from the job page. Our team reviews evidence from both sides and resolves within 2-3 days.' },
  { q: 'How do I withdraw earnings?', a: 'Visit Earnings, click Withdraw. Funds arrive in your bank account within 24 hours.' },
]

export function HelpPage({ role }: { role: 'platform' | 'client' | 'artisan' }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<number | null>(0)
  const filtered = faqs.filter(f => (f.q + f.a).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="dash-heading">
        <div><div className="date-line">Help & support</div><h1>We’re here to help</h1><p>Find answers or reach our team.</p></div>
      </div>
      <div className="dashboard-panels" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 16 }}>
        {[
          { title: 'Help center', desc: 'Browse guides and tutorials', Icon: BookOpen },
          { title: 'Live chat', desc: 'Chat with support', Icon: MessageCircle },
          { title: 'Email us', desc: 'support@trovia.com', Icon: Mail },
        ].map(({ title, desc, Icon }) => (
          <article className="panel" key={title} style={{ padding: 16, cursor: 'pointer' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span className="quick-icon"><Icon /></span>
              <div><b style={{ fontSize: 13 }}>{title}</b><small style={{ display: 'block', color: '#777382', fontSize: 11 }}>{desc}</small></div>
            </div>
          </article>
        ))}
      </div>
      <article className="panel">
        <div className="panel-heading"><div><h2>Frequently asked questions</h2><p>Quick answers to common questions</p></div></div>
        <div className="table-tools" style={{ paddingBottom: 12 }}>
          <label className="search-field" style={{ maxWidth: '100%' }}><Search /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search help..." aria-label="Search help" /></label>
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {filtered.map((f, i) => (
            <div key={f.q} style={{ border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
              <button onClick={() => setOpen(open === i ? null : i)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', border: 0, background: '#f0fdfa', cursor: 'pointer', fontSize: 12, fontWeight: 600, textAlign: 'left' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CircleHelp size={14} color="var(--purple)" /> {f.q}</span>
                <ChevronDown size={14} style={{ transform: open === i ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
              </button>
              {open === i && <div style={{ padding: '12px 14px', fontSize: 12, color: '#514b5b', lineHeight: 1.6 }}>{f.a}</div>}
            </div>
          ))}
        </div>
      </article>
      <article className="panel" style={{ marginTop: 16 }}>
        <div className="panel-heading"><div><h2>Contact support</h2><p>Still need help? Reach out.</p></div></div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}><Phone size={14} color="var(--purple)" /> +234 800 123 4567</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}><Mail size={14} color="var(--purple)" /> support@trovia.com</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}><LifeBuoy size={14} color="var(--purple)" /> 24/7 support for verified pros</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}><MessageCircle size={14} color="var(--purple)" /> Avg response: 12 min</div>
        </div>
      </article>
    </div>
  )
}