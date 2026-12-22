'use client'

import { WifiOff } from 'lucide-react'

export default function OfflinePage() {
  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--canvas)' }}>
      <div className="empty-state" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 20, maxWidth: 420 }}>
        <span className="empty-icon"><WifiOff /></span>
        <b>You’re offline</b>
        <p>Trovia needs a connection to load your jobs, messages and payments. Check your data or Wi‑Fi and try again.</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>Try again</button>
      </div>
    </main>
  )
}
