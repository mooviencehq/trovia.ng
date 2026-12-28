'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import api from '@/lib/api'
import { Loading, ErrorState } from '@/components/app-ui'

export default function Page() {
  const params = useParams()
  const slug = params?.slug as string
  const [page, setPage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!slug) return
    api.get(`/business-pages/p/${slug}`).then(setPage).catch((e: any) => setError(e?.message || 'Not found')).finally(() => setLoading(false))
  }, [slug])

  if (loading) return <Loading />
  if (error || !page) return <ErrorState message={error || 'Page not found'} />

  const accent = page.accentColor || '#0f766e'
  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      {page.coverUrl && <div style={{ height: 220, backgroundImage: `url(${page.coverUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,.06)', marginTop: page.coverUrl ? -40 : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {page.logoUrl && <img src={page.logoUrl} alt="" style={{ width: 72, height: 72, borderRadius: 12, objectFit: 'cover' }} />}
            <div>
              <h1 style={{ margin: 0, color: accent }}>{page.title}</h1>
              {page.tagline && <div style={{ color: '#6b7280' }}>{page.tagline}</div>}
            </div>
          </div>
          {page.about && <p style={{ marginTop: 16, lineHeight: 1.7 }}>{page.about}</p>}
          {page.services?.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h2 style={{ color: accent }}>Services</h2>
              <div style={{ display: 'grid', gap: 10 }}>
                {page.services.map((s: any, i: number) => (
                  <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
                    <div style={{ fontWeight: 600 }}>{s.name} {s.price && <span style={{ color: accent }}>· {s.price}</span>}</div>
                    <div style={{ color: '#6b7280', fontSize: 14 }}>{s.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div style={{ marginTop: 24, color: '#6b7280', fontSize: 14 }}>
            {page.contact?.location && <div>📍 {page.contact.location}</div>}
            {page.contact?.email && <div>✉ {page.contact.email}</div>}
            {page.contact?.phone && <div>📞 {page.contact.phone}</div>}
            {page.contact?.website && <div>🌐 {page.contact.website}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}