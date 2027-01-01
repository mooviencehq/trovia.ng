'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft, Bell, Camera, Check, CheckCheck, Crosshair, Loader2, Lock, LogOut, MapPin, MessageCircle, Paperclip,
  Save, Send, ShieldCheck, Trash2, User,
} from 'lucide-react'
import api, { errorMessage } from '@/lib/api'
import { itemsOf, uploadFile, useApi } from '@/lib/hooks'
import { ago, dateTime, labelize } from '@/lib/format'
import { useAppDispatch, useAppSelector } from '@/lib/redux/store'
import { endSession } from '@/lib/redux/auth.slice'
import { ChangePasswordForm } from './auth/change-password-form'
import { LocationSelector, LocationValue } from './location-selector'
import { Avatar, EmptyState, ErrorState, Loading, PageHeader, Panel, StatusPill, act, ask, toast } from './app-ui'
import { useMe } from './domain'

type Role = 'platform' | 'client' | 'artisan'
const BASE: Record<Role, string> = { platform: '/admin', client: '/client', artisan: '/dashboard' }

/* ---------------------------------------------------------------- profile */

export function ProfileForm() {
  const me = useMe()
  const [form, setForm] = useState({ fullName: '', phone: '', email: '' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (me.data) setForm({ fullName: me.data.fullName || '', phone: me.data.phone || '', email: me.data.email || '' })
  }, [me.data])

  if (me.loading && !me.data) return <Loading rows={3} />
  if (me.error) return <ErrorState message={me.error} onRetry={me.reload} />

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = await act(() => api.patch('/users/me', { fullName: form.fullName.trim(), phone: form.phone.trim() || undefined }), 'Profile saved')
    if (ok) await me.reload()
    setSaving(false)
  }

  const onAvatar = async (file?: File) => {
    if (!file) return
    setUploading(true)
    const ok = await act(async () => {
      const url = await uploadFile(file, 'trovia/avatars')
      await api.patch('/users/me', { avatarUrl: url })
    }, 'Photo updated')
    if (ok) await me.reload()
    setUploading(false)
  }

  return (
    <form className="form-grid" onSubmit={save}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar name={me.data?.fullName} src={me.data?.avatarUrl} size={72} />
        <label className="btn btn-outline btn-sm" style={{ position: 'relative', overflow: 'hidden' }}>
          {uploading ? <Loader2 className="spin" /> : <Camera />} {uploading ? 'Uploading…' : 'Change photo'}
          <input type="file" accept="image/*" style={{ position: 'absolute', inset: 0, opacity: 0 }} onChange={(e) => onAvatar(e.target.files?.[0])} disabled={uploading} />
        </label>
      </div>
      <div className="form-grid-2">
        <label className="field"><span className="field-label">Full name</span>
          <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required minLength={2} /></label>
        <label className="field"><span className="field-label">Phone</span>
          <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+234…" /></label>
      </div>
      <label className="field"><span className="field-label">Email</span>
        <input className="input" value={form.email} disabled />
        <span className="field-hint">{me.data?.emailVerified ? 'Verified. ' : ''}Contact support to change the email you sign in with.</span></label>
      <div className="form-actions">
        <button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 className="spin" /> : <Save />} Save changes</button>
      </div>
    </form>
  )
}

/* ---------------------------------------------------------- notifications */

const PREF_LABELS: Record<string, [string, string]> = {
  JOB_ALERT: ['Job alerts', 'New jobs that match your skills and saved searches'],
  APPLICATION: ['Applications', 'New applicants, shortlists and hiring decisions'],
  MESSAGE: ['Messages', 'When someone sends you a message'],
  PAYMENT: ['Payments', 'Deposits, escrow, payouts and withdrawals'],
  REVIEW: ['Reviews', 'When someone reviews your work'],
  VERIFICATION: ['Verification', 'Updates on your ID and badge checks'],
  SYSTEM: ['Account & security', 'Required notices about your account (always on)'],
}

export function NotificationPrefs() {
  const { data, loading, error, reload, setData } = useApi<Record<string, boolean>>('/users/me/notification-preferences')
  if (loading && !data) return <Loading rows={5} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const toggle = async (key: string, value: boolean) => {
    setData({ ...(data || {}), [key]: value })
    try {
      setData((await api.patch('/users/me/notification-preferences', { [key]: value })) as any)
    } catch (err) {
      toast.error(err)
      reload()
    }
  }
  return (
    <div>
      {Object.entries(PREF_LABELS).map(([key, [label, hint]]) => (
        <div className="toggle-row" key={key}>
          <span><b>{label}</b><small>{hint}</small></span>
          <span className="switch">
            <input type="checkbox" aria-label={label} checked={data?.[key] ?? true} disabled={key === 'SYSTEM'} onChange={(e) => toggle(key, e.target.checked)} />
            <span />
          </span>
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- location */

export function LocationSettings() {
  const me = useMe()
  const [value, setValue] = useState<LocationValue>({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (me.data) setValue({ stateId: me.data.stateId, lgaId: me.data.lgaId, wardId: me.data.wardId, communityId: me.data.communityId, address: me.data.address || '', latitude: me.data.latitude, longitude: me.data.longitude })
  }, [me.data])
  if (me.loading && !me.data) return <Loading rows={4} />
  const save = async () => {
    if (!value.stateId || !value.lgaId) return toast.error('Choose at least your state and LGA')
    setSaving(true)
    try {
      const res: any = await api.patch('/users/me/location', value)
      toast.success(res.locationVerified ? 'Location saved and verified' : value.address?.trim() && !value.communityId ? 'Address saved. It is not GPS-verified yet.' : value.latitude ? 'Saved. Pick a listed community near you to verify your location.' : 'Location saved. Use your GPS to verify it.')
      me.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="form-grid">
      <div className="toggle-row" style={{ paddingTop: 0 }}>
        <span><b>{[me.data?.address, me.data?.community?.name?.replace(/_/g, ' '), me.data?.lga?.name, me.data?.state?.name].filter(Boolean).join(', ') || 'No location set'}</b>
          <small>{me.data?.locationVerified ? `Verified ${ago(me.data.locationVerifiedAt)}` : 'Verified locations rank higher in local search'}</small></span>
        {me.data?.locationVerified ? <StatusPill value="VERIFIED" /> : <StatusPill value="UNVERIFIED" />}
      </div>
      <LocationSelector value={value} onChange={setValue} />
      <div className="form-actions"><button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? <Loader2 className="spin" /> : <MapPin />} Save location</button></div>
    </div>
  )
}

/* ----------------------------------------------------------------- settings */

export function SettingsTabs({ role, initial = 'profile' }: { role: Role; initial?: 'profile' | 'notifications' | 'security' | 'location' }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const [tab, setTab] = useState(initial)
  const tabs = [
    { id: 'profile', label: 'Profile', Icon: User },
    { id: 'notifications', label: 'Notifications', Icon: Bell },
    { id: 'security', label: 'Security', Icon: Lock },
    ...(role === 'platform' ? [] : [{ id: 'location', label: 'Location', Icon: MapPin }]),
  ] as const
  const logoutAll = async () => {
    const ok = await ask({ title: 'Sign out of Trovia?', body: 'You’ll need your password to sign back in on this device.', confirmLabel: 'Sign out', danger: true, icon: LogOut })
    if (!ok) return
    try { await api.post('/auth/logout') } catch { /* already signed out */ }
    endSession(dispatch)
    router.replace('/login')
  }
  return (
    <div>
      <PageHeader eyebrow="Settings" title="Account settings" description="Your details, how we contact you, and how you sign in." />
      <div className="settings-layout">
        <nav className="panel settings-nav" style={{ padding: 8 }} aria-label="Settings sections">
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} className={tab === id ? 'nav-active' : ''} onClick={() => setTab(id as any)}><Icon size={16} /> {label}</button>
          ))}
        </nav>
        <Panel title={tabs.find((t) => t.id === tab)?.label}>
          {tab === 'profile' && <ProfileForm />}
          {tab === 'notifications' && <NotificationPrefs />}
          {tab === 'location' && <LocationSettings />}
          {tab === 'security' && (
            <div className="form-grid">
              <ChangePasswordForm />
              <div className="toggle-row">
                <span><b>Sign out</b><small>End your session on this device.</small></span>
                <button className="btn btn-outline btn-sm" onClick={logoutAll}><LogOut /> Sign out</button>
              </div>
            </div>
          )}
        </Panel>
      </div>
      {role !== 'platform' && (
        <p className="field-hint" style={{ marginTop: 12 }}>
          Looking for your {role === 'client' ? 'company profile' : 'public profile'}? <Link className="link-btn" href={role === 'client' ? '/client/company-profile' : '/dashboard/profile'}>Edit it here</Link>.
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ notifications */

export function NotificationsPage({ role }: { role: Role }) {
  const router = useRouter()
  const [unread, setUnread] = useState(false)
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi<any>('/notifications', { unread: unread ? 'true' : undefined, page, limit: 20 })
  const items = itemsOf(data)
  const open = async (n: any) => {
    if (!n.readAt) await api.patch(`/notifications/${n.id}/read`).catch(() => {})
    const base = BASE[role]
    const d = n.data || {}
    if (d.threadId) router.push(`${base}/messages?thread=${d.threadId}`)
    else if (n.type === 'PAYMENT') router.push(role === 'client' ? '/client/payments/transactions' : role === 'artisan' ? '/dashboard/earnings/transactions' : '/admin/transactions')
    else if (n.type === 'APPLICATION') router.push(role === 'client' ? '/client/applications' : '/dashboard/applications')
    else if (n.type === 'REVIEW') router.push(role === 'client' ? '/client/reviews' : '/dashboard/profile/reviews')
    else if (n.type === 'VERIFICATION') router.push(role === 'client' ? '/client/verification' : '/dashboard/profile/verification')
    else reload()
  }
  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Everything that happened on your account."
        actions={<>
          <button className="btn btn-outline" onClick={() => act(() => api.patch('/notifications/read-all'), 'All caught up').then(reload)}><CheckCheck /> Mark all read</button>
          <Link className="btn btn-ghost" href={`${BASE[role]}/settings${role === 'platform' ? '' : '/notifications'}`}><Bell /> Preferences</Link>
        </>}
      />
      <div className="filter-chips">
        <button className="filter-chip" aria-pressed={!unread} onClick={() => { setUnread(false); setPage(1) }}>All</button>
        <button className="filter-chip" aria-pressed={unread} onClick={() => { setUnread(true); setPage(1) }}>Unread</button>
      </div>
      <article className="panel" style={{ padding: '4px 20px' }}>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Loading /> : items.length === 0 ? (
          <EmptyState icon={Bell} title={unread ? 'No unread notifications' : 'No notifications yet'} body="We’ll let you know about applications, messages and payments here." />
        ) : (
          <div className="list-rows">
            {items.map((n: any) => (
              <div className="list-row" key={n.id}>
                {!n.readAt ? <span className="unread-dot" /> : <span style={{ width: 8 }} />}
                <button className="grow" style={{ border: 0, background: 'none', textAlign: 'left', padding: 0, color: 'inherit' }} onClick={() => open(n)}>
                  <b style={{ fontWeight: n.readAt ? 550 : 700 }}>{n.title}</b>
                  <small>{n.body}</small>
                  <small style={{ color: 'var(--ink-400)' }}>{labelize(n.type)} · {ago(n.createdAt)}</small>
                </button>
                <button className="row-action" aria-label="Delete notification" onClick={() => act(() => api.delete(`/notifications/${n.id}`)).then(reload)}><Trash2 /></button>
              </div>
            ))}
          </div>
        )}
      </article>
      {(data?.meta?.totalPages ?? 1) > 1 && (
        <div className="form-actions" style={{ justifyContent: 'center' }}>
          <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</button>
          <button className="btn btn-outline btn-sm" disabled={page >= data.meta.totalPages} onClick={() => setPage(page + 1)}>Older</button>
        </div>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------- messages */

export function MessagesPage({ role }: { role: Role }) {
  const params = useSearchParams()
  const router = useRouter()
  const me = useAppSelector((s) => s.auth.user)
  const [active, setActive] = useState<string | null>(params.get('thread'))
  const threads = useApi<any[]>('/messages/threads', undefined, { poll: 15000 })
  const thread = useApi<any>(active ? `/messages/threads/${active}` : null, { limit: 50 }, { poll: 5000 })
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [q, setQ] = useState('')

  const list = (threads.data || []).filter((t) => {
    const other = t.clientId === me?.id ? t.worker : t.client
    return `${other?.fullName} ${t.job?.title || ''}`.toLowerCase().includes(q.toLowerCase())
  })

  useEffect(() => {
    // Scroll to the newest message when a thread opens or a message arrives.
    const el = document.getElementById('chat-body')
    if (el) el.scrollTop = el.scrollHeight
  }, [thread.data?.items?.length, active])

  const select = (id: string) => {
    setActive(id)
    router.replace(`${BASE[role]}/messages?thread=${id}`)
    setTimeout(() => threads.reload(), 400)
  }

  const send = async (payload: { content?: string; mediaUrl?: string; type?: string }) => {
    if (!active) return
    setSending(true)
    try {
      await api.post('/messages/send', { threadId: active, ...payload })
      setText('')
      thread.reload()
      threads.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSending(false)
    }
  }

  const attach = async (file?: File) => {
    if (!file) return
    setSending(true)
    try {
      const url = await uploadFile(file, 'trovia/messages')
      await send({ mediaUrl: url, type: file.type.startsWith('image/') ? 'IMAGE' : 'FILE', content: file.type.startsWith('image/') ? undefined : file.name })
    } catch (err) {
      toast.error(err)
      setSending(false)
    }
  }

  const current = (threads.data || []).find((t) => t.id === active) || thread.data?.thread
  const other = current ? (current.clientId === me?.id ? current.worker : current.client) : null

  return (
    <div>
      <PageHeader title="Messages" description="Talk to clients and pros before and during a job. Keep payments on Trovia so you’re protected." />
      <article className="panel chat" data-open={active ? 'true' : 'false'}>
        <aside className="chat-list">
          <div style={{ padding: 10, borderBottom: '1px solid var(--line)' }}>
            <label className="search-field" style={{ maxWidth: 'none' }}><MessageCircle /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conversations" /></label>
          </div>
          {threads.loading && !threads.data ? <Loading /> : list.length === 0 ? (
            <EmptyState icon={MessageCircle} title="No conversations yet" body={role === 'client' ? 'Message a pro from their application or from Find a pro.' : 'Clients can message you about jobs, and you can message them from a job you applied to.'} />
          ) : list.map((t) => {
            const o = t.clientId === me?.id ? t.worker : t.client
            return (
              <button key={t.id} aria-current={t.id === active} onClick={() => select(t.id)}>
                <Avatar name={o?.fullName} src={o?.avatarUrl} size={40} />
                <span className="grow">
                  <b>{o?.fullName || 'Conversation'}</b>
                  <small>{t.lastMessage ? `${t.lastMessage.senderId === me?.id ? 'You: ' : ''}${t.lastMessage.content || 'Attachment'}` : t.job?.title || 'No messages yet'}</small>
                </span>
                <span style={{ display: 'grid', justifyItems: 'end', gap: 4 }}>
                  <small className="muted" style={{ fontSize: 11 }}>{ago(t.lastMessageAt || t.createdAt)}</small>
                  {t.unreadCount > 0 && <span className="chat-count">{t.unreadCount}</span>}
                </span>
              </button>
            )
          })}
        </aside>
        <section className="chat-pane">
          {!active ? (
            <EmptyState icon={MessageCircle} title="Select a conversation" body="Your messages are private between you and the other person." />
          ) : (
            <>
              <header className="chat-head">
                <button className="icon-button chat-back" aria-label="Back to conversations" onClick={() => { setActive(null); router.replace(`${BASE[role]}/messages`) }}><ArrowLeft /></button>
                <Avatar name={other?.fullName} src={other?.avatarUrl} size={38} />
                <span className="grow"><b style={{ display: 'block' }}>{other?.fullName || '…'}</b><small className="muted">{current?.job?.title || 'Direct message'}</small></span>
              </header>
              <div className="chat-body" id="chat-body">
                {thread.loading && !thread.data ? <Loading /> : thread.error ? <ErrorState message={thread.error} onRetry={thread.reload} /> : (
                  (thread.data?.items || []).length === 0 ? <EmptyState icon={Send} title="Say hello" body="Introduce yourself and ask any questions about the job." /> :
                  thread.data.items.map((m: any) => (
                    <div key={m.id} className={`bubble ${m.senderId === me?.id ? 'mine' : ''}`}>
                      {m.type === 'IMAGE' && m.mediaUrl ? <a href={m.mediaUrl} target="_blank" rel="noreferrer"><img src={m.mediaUrl} alt="Shared image" /></a> : null}
                      {m.type === 'FILE' && m.mediaUrl ? <a href={m.mediaUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}><Paperclip size={13} /> {m.content || 'Attachment'}</a> : m.content}
                      <time>{dateTime(m.createdAt)}{m.senderId === me?.id && (m.readAt ? ' · Seen' : '')}</time>
                    </div>
                  ))
                )}
              </div>
              <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ content: text.trim() }) }}>
                <label className="icon-button" aria-label="Attach a file" style={{ position: 'relative', overflow: 'hidden' }}>
                  <Paperclip />
                  <input type="file" accept="image/*,application/pdf" style={{ position: 'absolute', inset: 0, opacity: 0 }} onChange={(e) => attach(e.target.files?.[0])} disabled={sending} />
                </label>
                <textarea
                  className="input"
                  rows={1}
                  value={text}
                  placeholder="Write a message…"
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (text.trim()) send({ content: text.trim() }) } }}
                />
                <button className="btn btn-primary" disabled={sending || !text.trim()} aria-label="Send">{sending ? <Loader2 className="spin" /> : <Send />}</button>
              </form>
            </>
          )}
        </section>
      </article>
    </div>
  )
}

/* ------------------------------------------------------------- verification */

const BADGES: Record<string, [string, string]> = {
  EMAIL: ['Email', 'Confirmed when you verified your email.'],
  PHONE: ['Phone number', 'Confirm your phone number.'],
  ID: ['Government ID', 'NIN slip, driver’s licence, voter’s card or international passport.'],
  ADDRESS: ['Address', 'A recent utility bill or bank statement showing your address.'],
  SKILL: ['Trade certificate', 'A certificate, licence or trade test result for your skill.'],
  BUSINESS: ['Business registration', 'CAC certificate for registered businesses.'],
}

export function VerificationCenter({ types }: { types: string[] }) {
  const { data, loading, error, reload } = useApi<any[]>('/trust/verification/me')
  const submit = async (type: string) => {
    let file: File | undefined
    const out = await ask({
      title: `Verify your ${BADGES[type][0].toLowerCase()}`,
      body: (
        <>
          <p>{BADGES[type][1]}</p>
          <label className="upload-drop" style={{ marginTop: 8 }}>
            <input type="file" accept="image/*,application/pdf" onChange={(e) => { file = e.target.files?.[0]; const s = document.getElementById('picked-file'); if (s) s.textContent = file?.name || '' }} />
            <Paperclip /><b>Choose a photo or PDF</b><small id="picked-file">Max 10MB</small>
          </label>
        </>
      ),
      fields: [{ name: 'note', label: 'Document number or note (optional)', type: 'text' }],
      confirmLabel: 'Submit for review',
      icon: ShieldCheck,
      onSubmit: async (v) => {
        if (!file) throw new Error('Choose a document to upload')
        const url = await uploadFile(file, 'trovia/verification')
        await api.post('/trust/verification', { type, documentUrl: url, note: v.note || undefined })
      },
    })
    if (out) {
      toast.success('Submitted. Our team usually reviews documents within 24 hours.')
      reload()
    }
  }
  if (loading && !data) return <Loading />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const byType = Object.fromEntries((data || []).map((b) => [b.type, b]))
  return (
    <div className="list-rows">
      {types.map((t) => {
        const b = byType[t]
        const status = b?.status || 'UNVERIFIED'
        return (
          <div className="list-row" key={t}>
            <span className="metric-icon"><ShieldCheck /></span>
            <span className="grow"><b>{BADGES[t][0]}</b><small>{b?.note && status === 'REJECTED' ? `Rejected: ${b.note}` : BADGES[t][1]}</small></span>
            <StatusPill value={status} />
            {t !== 'EMAIL' && (status === 'UNVERIFIED' || status === 'REJECTED') && (
              <button className="btn btn-outline btn-sm" onClick={() => submit(t)}>{status === 'REJECTED' ? 'Resubmit' : 'Verify'}</button>
            )}
            {status === 'VERIFIED' && <Check color="var(--success)" />}
          </div>
        )
      })}
    </div>
  )
}

export function errorText(err: unknown) {
  return errorMessage(err)
}
