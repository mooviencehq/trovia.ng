'use client'

import { Check, Mail, ShieldCheck } from 'lucide-react'

export function VerificationBadge({
  nin = false,
  email = false,
  size = 'sm',
}: {
  nin?: boolean
  email?: boolean
  size?: 'sm' | 'md'
}) {
  const verified = nin && email
  const partial = nin || email
  const pad = size === 'md' ? '6px 10px' : '3px 8px'
  const fs = size === 'md' ? 11 : 9
  if (!partial) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: pad, borderRadius: 999, background: '#e0f2f1', color: '#777382', fontSize: fs, fontWeight: 650 }}>
        Unverified
      </span>
    )
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: pad, borderRadius: 999, background: verified ? '#e8f7ee' : '#fff7e6', color: verified ? '#1f7a45' : '#a06a00', fontSize: fs, fontWeight: 700, border: `1px solid ${verified ? '#bfe6cd' : '#f3d9a0'}` }}>
      <ShieldCheck size={size === 'md' ? 13 : 10} />
      {verified ? 'Verified' : 'Partially verified'}
      {verified && <Check size={size === 'md' ? 11 : 9} />}
    </span>
  )
}

export function VerificationChecks({ nin, email }: { nin: boolean; email: boolean }) {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {[
        { label: 'Email verified', done: email, Icon: Mail },
        { label: 'NIN verified', done: nin, Icon: ShieldCheck },
      ].map(({ label, done, Icon }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: done ? '#1f7a45' : '#777382' }}>
          <span style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 6, background: done ? '#e8f7ee' : '#e0f2f1' }}>
            <Icon size={13} />
          </span>
          {label}
          {done && <Check size={12} style={{ marginLeft: 'auto', color: '#1f7a45' }} />}
        </div>
      ))}
    </div>
  )
}