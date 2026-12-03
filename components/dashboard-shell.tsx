'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Activity, ArrowRight, BarChart3, Bell, BriefcaseBusiness, Building2, CalendarDays, ChevronDown,
  ChevronRight, CircleHelp, ClipboardList, CreditCard, Database, FileText, Filter, Globe, GraduationCap,
  Hammer, LayoutDashboard, LifeBuoy, MapPin, Menu, MessageCircle, MoreHorizontal, Plus, Search,
  LogOut, Settings, Shield, ShieldCheck, Sparkles, Star, Store, Truck, Users, Wallet, Wrench, X,
} from 'lucide-react'
import { Modal } from './modal'

type Role = 'platform' | 'client' | 'artisan'

const baseByRole: Record<Role, string> = {
  platform: '/admin',
  client: '/client',
  artisan: '/dashboard',
}

const profileHrefByRole: Record<Role, string> = {
  platform: '/admin/settings',
  client: '/client/company-profile',
  artisan: '/dashboard/profile',
}

const roleMeta: Record<Role, { label: string; initials: string; person: string; org: string }> = {
  platform: { label: 'Platform admin', initials: 'PA', person: 'Amara Okafor', org: 'Trovia HQ' },
  client: { label: 'Client admin', initials: 'CA', person: 'Tunde Adebayo', org: 'Adeola Home & Co.' },
  artisan: { label: 'Artisan dashboard', initials: 'AD', person: 'Chinedu Okafor', org: 'Artisan workspace' },
}

type NavItem = { name: string; href: string; Icon: any }
type NavGroup = { label: string; items: NavItem[] }

const navByRole: Record<Role, NavGroup[]> = {
  platform: [
    { label: 'Overview', items: [{ name: 'Dashboard', href: '/admin/overview', Icon: LayoutDashboard }] },
    { label: 'User management', items: [
      { name: 'All users', href: '/admin/users', Icon: Users },
      { name: 'Workers / artisans', href: '/admin/users/workers', Icon: Hammer },
      { name: 'Clients / employers', href: '/admin/users/clients', Icon: Building2 },
      { name: 'Dual-role accounts', href: '/admin/users/dual-role', Icon: Users },
      { name: 'User verification', href: '/admin/users/verification', Icon: ShieldCheck },
      { name: 'Suspended accounts', href: '/admin/users/suspended', Icon: Shield },
    ]},
    { label: 'Job management', items: [
      { name: 'All jobs', href: '/admin/jobs', Icon: ClipboardList },
      { name: 'Pending approval', href: '/admin/jobs/pending', Icon: FileText },
      { name: 'Active jobs', href: '/admin/jobs/active', Icon: Activity },
      { name: 'In-progress jobs', href: '/admin/jobs/in-progress', Icon: Truck },
      { name: 'Completed jobs', href: '/admin/jobs/completed', Icon: CheckIcon },
      { name: 'Reported jobs', href: '/admin/jobs/reported', Icon: Shield },
      { name: 'Featured jobs', href: '/admin/jobs/featured', Icon: Star },
      { name: 'External job feeds', href: '/admin/jobs/external-feeds', Icon: Globe },
    ]},
    { label: 'Location management', items: [
      { name: 'States', href: '/admin/locations/states', Icon: MapPin },
      { name: 'LGAs', href: '/admin/locations/lgas', Icon: MapPin },
      { name: 'Wards', href: '/admin/locations/wards', Icon: MapPin },
      { name: 'Communities', href: '/admin/locations/communities', Icon: MapPin },
      { name: 'Community radius', href: '/admin/locations/radius', Icon: Globe },
      { name: 'Location verification logs', href: '/admin/locations/verification-logs', Icon: FileText },
    ]},
    { label: 'Categories & skills', items: [
      { name: 'Job categories', href: '/admin/categories', Icon: ClipboardList },
      { name: 'Subcategories', href: '/admin/categories/subcategories', Icon: ClipboardList },
      { name: 'Skills management', href: '/admin/categories/skills', Icon: Wrench },
      { name: 'Featured categories', href: '/admin/categories/featured', Icon: Star },
    ]},
    { label: 'Applications & matching', items: [
      { name: 'Job applications', href: '/admin/applications', Icon: FileText },
      { name: 'Matching activity', href: '/admin/matching/activity', Icon: Activity },
      { name: 'AI recommendations', href: '/admin/matching/ai', Icon: Sparkles },
      { name: 'Matching configuration', href: '/admin/matching/config', Icon: Settings },
      { name: 'Saved searches & alerts', href: '/admin/matching/saved-searches', Icon: Search },
    ]},
    { label: 'Communication', items: [
      { name: 'Messages monitoring', href: '/admin/communication/messages', Icon: MessageCircle },
      { name: 'Reports', href: '/admin/reports', Icon: FileText },
      { name: 'Announcements', href: '/admin/communication/announcements', Icon: Bell },
      { name: 'Push notifications', href: '/admin/communication/push', Icon: Bell },
    ]},
    { label: 'Trust & safety', items: [
      { name: 'Verification management', href: '/admin/trust/verification', Icon: ShieldCheck },
      { name: 'Reviews & ratings', href: '/admin/trust/reviews', Icon: Star },
      { name: 'Trust scores', href: '/admin/trust/scores', Icon: BarChart3 },
      { name: 'Complaints', href: '/admin/trust/complaints', Icon: Shield },
      { name: 'Dispute resolution', href: '/admin/disputes', Icon: Shield },
      { name: 'Moderation queue', href: '/admin/trust/moderation', Icon: Filter },
    ]},
    { label: 'Financial management', items: [
      { name: 'Transactions', href: '/admin/transactions', Icon: CreditCard },
      { name: 'Commissions', href: '/admin/finance/commissions', Icon: Wallet },
      { name: 'Withdrawals', href: '/admin/finance/withdrawals', Icon: Wallet },
      { name: 'Deposits', href: '/admin/finance/deposits', Icon: Wallet },
      { name: 'Subscriptions', href: '/admin/finance/subscriptions', Icon: CreditCard },
      { name: 'Featured listings', href: '/admin/finance/featured-listings', Icon: Star },
      { name: 'Revenue reports', href: '/admin/finance/revenue', Icon: BarChart3 },
      { name: 'Payment settings', href: '/admin/finance/payment-settings', Icon: Settings },
    ]},
    { label: 'Subscription management', items: [
      { name: 'Free plan', href: '/admin/subscriptions/free', Icon: Store },
      { name: 'Professional plan', href: '/admin/subscriptions/professional', Icon: Store },
      { name: 'Business plan', href: '/admin/subscriptions/business', Icon: Store },
      { name: 'Subscribers', href: '/admin/subscriptions/subscribers', Icon: Users },
      { name: 'Plan configuration', href: '/admin/subscriptions/config', Icon: Settings },
    ]},
    { label: 'External integrations', items: [
      { name: 'Jobberman integration', href: '/admin/integrations/jobberman', Icon: Globe },
      { name: 'Hot Nigerian Jobs', href: '/admin/integrations/hotnigerianjobs', Icon: Globe },
      { name: 'External feed management', href: '/admin/integrations/feeds', Icon: Database },
      { name: 'API integration logs', href: '/admin/integrations/logs', Icon: FileText },
    ]},
    { label: 'Platform configuration', items: [
      { name: 'General settings', href: '/admin/settings', Icon: Settings },
      { name: 'Authentication settings', href: '/admin/settings/auth', Icon: ShieldCheck },
      { name: 'Security settings', href: '/admin/settings/security', Icon: Shield },
      { name: 'Notification settings', href: '/admin/settings/notifications', Icon: Bell },
      { name: 'AI moderation settings', href: '/admin/settings/ai-moderation', Icon: Sparkles },
      { name: 'System logs', href: '/admin/settings/system-logs', Icon: FileText },
      { name: 'Audit logs', href: '/admin/settings/audit-logs', Icon: FileText },
      { name: 'Admin roles & permissions', href: '/admin/settings/roles', Icon: Users },
    ]},
  ],
  client: [
    { label: 'Overview', items: [{ name: 'Dashboard', href: '/client/overview', Icon: LayoutDashboard }] },
    { label: 'Job management', items: [
      { name: 'Post a job', href: '/client/post-job', Icon: Plus },
      { name: 'My jobs', href: '/client/my-jobs', Icon: ClipboardList },
      { name: 'Active jobs', href: '/client/jobs/active', Icon: Activity },
      { name: 'Draft jobs', href: '/client/jobs/drafts', Icon: FileText },
      { name: 'In-progress jobs', href: '/client/jobs/in-progress', Icon: Truck },
      { name: 'Completed jobs', href: '/client/jobs/completed', Icon: CheckIcon },
      { name: 'Cancelled jobs', href: '/client/jobs/cancelled', Icon: Shield },
      { name: 'Featured jobs', href: '/client/jobs/featured', Icon: Star },
    ]},
    { label: 'Recruitment', items: [
      { name: 'Applications', href: '/client/applications', Icon: FileText },
      { name: 'Shortlisted workers', href: '/client/recruitment/shortlisted', Icon: Star },
      { name: 'Hired workers', href: '/client/recruitment/hired', Icon: Users },
      { name: 'Saved workers', href: '/client/recruitment/saved', Icon: Users },
      { name: 'Recently viewed', href: '/client/recruitment/recent', Icon: Activity },
    ]},
    { label: 'Communication', items: [
      { name: 'Messages', href: '/client/messages', Icon: MessageCircle },
      { name: 'Notifications', href: '/client/notifications', Icon: Bell },
    ]},
    { label: 'Financial management', items: [
      { name: 'Wallet', href: '/client/payments', Icon: Wallet },
      { name: 'Fund wallet', href: '/client/payments/fund', Icon: CreditCard },
      { name: 'Transactions', href: '/client/payments/transactions', Icon: CreditCard },
      { name: 'Payment history', href: '/client/payments/history', Icon: FileText },
      { name: 'Subscription plans', href: '/client/payments/subscriptions', Icon: Store },
      { name: 'Billing', href: '/client/payments/billing', Icon: FileText },
    ]},
    { label: 'Trust & profile', items: [
      { name: 'Employer profile', href: '/client/company-profile', Icon: Building2 },
      { name: 'Verification', href: '/client/verification', Icon: ShieldCheck },
      { name: 'Reviews & ratings', href: '/client/reviews', Icon: Star },
      { name: 'Hiring history', href: '/client/hiring-history', Icon: ClipboardList },
    ]},
    { label: 'Settings', items: [
      { name: 'Account settings', href: '/client/settings', Icon: Settings },
      { name: 'Security', href: '/client/settings/security', Icon: Shield },
      { name: 'Notification preferences', href: '/client/settings/notifications', Icon: Bell },
    ]},
  ],
  artisan: [
    { label: 'Overview', items: [{ name: 'Dashboard', href: '/dashboard/overview', Icon: LayoutDashboard }] },
    { label: 'Find work', items: [
      { name: 'Discover', href: '/dashboard/find-work', Icon: Search },
      { name: 'Recommended', href: '/dashboard/find-work/recommended', Icon: Sparkles },
      { name: 'Nearby', href: '/dashboard/find-work/nearby', Icon: MapPin },
      { name: 'External', href: '/dashboard/find-work/external', Icon: Globe },
      { name: 'Saved', href: '/dashboard/find-work/saved', Icon: Star },
      { name: 'Recent', href: '/dashboard/find-work/recent', Icon: Activity },
      { name: 'Alerts', href: '/dashboard/find-work/alerts', Icon: Bell },
    ]},
    { label: 'Applications', items: [
      { name: 'All', href: '/dashboard/applications', Icon: FileText },
      { name: 'Shortlisted', href: '/dashboard/applications/shortlisted', Icon: Star },
      { name: 'Interview', href: '/dashboard/applications/interview', Icon: MessageCircle },
      { name: 'Accepted', href: '/dashboard/applications/accepted', Icon: CheckIcon },
      { name: 'Rejected', href: '/dashboard/applications/rejected', Icon: Shield },
    ]},
    { label: 'Work & earnings', items: [
      { name: 'Active', href: '/dashboard/work/active', Icon: Activity },
      { name: 'In progress', href: '/dashboard/work/in-progress', Icon: Truck },
      { name: 'Completed', href: '/dashboard/work/completed', Icon: CheckIcon },
      { name: 'History', href: '/dashboard/work/history', Icon: ClipboardList },
      { name: 'Earnings', href: '/dashboard/earnings/summary', Icon: Wallet },
      { name: 'Withdraw', href: '/dashboard/earnings/withdraw', Icon: CreditCard },
      { name: 'Transactions', href: '/dashboard/earnings/transactions', Icon: CreditCard },
      { name: 'Subscriptions', href: '/dashboard/earnings/subscriptions', Icon: Store },
    ]},
    { label: 'Communication', items: [
      { name: 'Messages', href: '/dashboard/messages', Icon: MessageCircle },
      { name: 'Notifications', href: '/dashboard/notifications', Icon: Bell },
    ]},
    { label: 'Profile', items: [
      { name: 'Profile', href: '/dashboard/profile', Icon: Users },
      { name: 'Skills', href: '/dashboard/profile/skills', Icon: Wrench },
      { name: 'Portfolio', href: '/dashboard/profile/portfolio', Icon: BriefcaseBusiness },
      { name: 'Experience', href: '/dashboard/profile/experience', Icon: GraduationCap },
      { name: 'Availability', href: '/dashboard/profile/availability', Icon: CalendarDays },
      { name: 'Verification', href: '/dashboard/profile/verification', Icon: ShieldCheck },
      { name: 'Reviews', href: '/dashboard/profile/reviews', Icon: Star },
    ]},
    { label: 'Settings', items: [
      { name: 'Account', href: '/dashboard/settings', Icon: Settings },
      { name: 'Security', href: '/dashboard/settings/security', Icon: Shield },
      { name: 'Location', href: '/dashboard/settings/location', Icon: MapPin },
      { name: 'Notifications', href: '/dashboard/settings/notifications', Icon: Bell },
    ]},
  ],
}

function CheckIcon() { return <span style={{ display: 'inline-block' }}>✓</span> }

const notifications = [
  { id: 1, title: 'New application received', desc: 'Chinedu Okafor applied to Kitchen cabinet installation', time: '2 min ago', Icon: BriefcaseBusiness },
  { id: 2, title: 'Payment released', desc: '₦65,000 released from escrow for bathroom plumbing', time: '1 hour ago', Icon: Wallet },
  { id: 3, title: 'Dispute update', desc: '#DSP-101 moved to under review', time: '3 hours ago', Icon: Shield },
  { id: 4, title: 'New message', desc: 'Mariam Bello sent you a message', time: 'Yesterday', Icon: MessageCircle },
]

export function DashboardShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const meta = roleMeta[role]
  const groups = navByRole[role]
  const base = baseByRole[role]
  const allItems = groups.flatMap(g => g.items)
  const active = allItems.find((n) => pathname === n.href || pathname.startsWith(n.href + '/'))?.name || 'Overview'
  const activeGroup = groups.find((g) => g.items.some((i) => i.name === active)) || groups[0]
  const [mobileNav, setMobileNav] = useState(false)
  const [notice, setNotice] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [locationLabel, setLocationLabel] = useState('Lagos · Ikeja')
  const [pendingTab, setPendingTab] = useState<string | null>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  useEffect(() => { setPendingTab(null) }, [active])
  const requestLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setLocationLabel('Location unavailable'); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocationLabel(`${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`),
      () => setLocationLabel('Enable location access')
    )
  }

  const personSubtitle = role === 'artisan' ? 'Master artisan' : role === 'client' ? 'Workspace owner' : 'Platform admin'

  const go = (href: string) => { router.push(href); setMobileNav(false) }

  const switchWorkspace = (target: Role) => {
    setWorkspaceOpen(false)
    if (target === 'client') router.push('/client/overview')
    else if (target === 'artisan') router.push('/dashboard/overview')
  }

  return (
    <main className="dashboard-layout">
      <aside className={`dashboard-sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <Link href="/" className="brand"><img src="/logo.png" alt="Trovia" className="brand-logo" /> <span>Trovia</span></Link>
        <div style={{ overflowY: 'hidden', flex: 1, paddingRight: 4, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {groups.map((g) => (
            <button key={g.label} onClick={() => go(g.items[0].href)} className="sidebar-group" style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', flex: 1, border: 0, background: activeGroup.label === g.label ? '#b2dfdb' : 'transparent', color: activeGroup.label === g.label ? '#008080' : '#625d6b', padding: '8px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600, textAlign: 'left', cursor: 'pointer', minHeight: 0 }}>
              {(() => { const Icon = g.items[0].Icon; return <Icon /> })()}
              <span>{g.label}</span>
            </button>
          ))}
        </div>
        <div className="profile-mini" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderTop: '1px solid var(--line)', marginTop: 8 }}>
          <button onClick={() => go(profileHrefByRole[role])} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left', padding: 0 }}>
            <div className="profile-avatar">{meta.initials}</div>
            <span><b>{meta.person}</b><small>{personSubtitle}</small></span>
          </button>
          <button onClick={() => setLogoutOpen(true)} aria-label="Log out" style={{ border: 0, background: 'transparent', color: '#777382', cursor: 'pointer', padding: 4 }}><MoreHorizontal /></button>
        </div>
      </aside>
      {mobileNav && <button className="mobile-nav-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {groups.slice(0, 4).map((g) => {
          const Icon = g.items[0].Icon
          return (
            <button key={g.label} onClick={() => go(g.items[0].href)} className={activeGroup.label === g.label ? 'bottom-active' : ''}>
              <Icon /><span>{g.label}</span>
            </button>
          )
        })}
        <button onClick={() => setMobileNav(true)} aria-label="More sections"><Menu /><span>More</span></button>
      </nav>
      {logoutOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.35)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setLogoutOpen(false)}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, maxWidth: 320, width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,.15)' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700 }}>Log out?</h3>
            <p style={{ margin: '0 0 16px', color: '#777382', fontSize: 14 }}>Are you sure you want to log out?</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setLogoutOpen(false)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={() => router.push('/login')} style={{ padding: '8px 14px', borderRadius: 8, border: 0, background: 'var(--purple)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Log out</button>
            </div>
          </div>
        </div>
      )}
      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <button className="icon-button nav-toggle" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu /></button>
          <div className="breadcrumbs" onClick={() => go(`${base}/overview`)} style={{ cursor: 'pointer' }}><span>Workspace</span><ChevronRight /><b>{active}</b></div>
          <button onClick={requestLocation} style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 12, color: '#777382', fontSize: 11, border: 0, background: 'transparent', cursor: 'pointer' }} title="Use current location">
            <MapPin size={13} /> {locationLabel}
          </button>
          <div className="topbar-tools">
            <button className="icon-button" aria-label="Messages" onClick={() => go(`${base}/messages`)} style={{ position: 'relative' }}><MessageCircle /><i style={{ position: 'absolute', top: 2, right: 2, minWidth: 14, height: 14, borderRadius: 7, background: '#26a69a', color: '#fff', fontSize: 9, display: 'grid', placeItems: 'center', padding: '0 3px' }}>3</i></button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotifOpen(true)}><Bell /><i /></button>
            <button className="profile-avatar top-avatar" aria-label="Profile" onClick={() => go(profileHrefByRole[role])} style={{ border: 0, cursor: 'pointer' }}>{meta.initials}</button>
          </div>
        </header>
        <div className="dashboard-tabs-wrap">
          {activeGroup.items.length > 1 && (
            <div className="dashboard-tabs" role="tablist" aria-label={activeGroup.label}>
              {activeGroup.items.map(({ name, href, Icon }) => (
                <button key={name + href} onClick={() => { setPendingTab(name); go(href) }} className={active === name || pendingTab === name ? 'tab-active' : ''} role="tab" aria-selected={active === name || pendingTab === name}>
                  <Icon /><span>{name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="dashboard-content">
          {notice && <div role="status" className="toast-note">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X /></button></div>}
          {children}
          <footer className="dashboard-footer"><span>© 2025 Trovia</span><span>Made for the people who get things done <span className="footer-heart">♥</span></span><Link href="/features">Help & support</Link></footer>
        </div>
      </section>

      <Modal open={notifOpen} onClose={() => setNotifOpen(false)} title="Notifications">
        <div style={{ display: 'grid', gap: 10 }}>
          {notifications.map((n) => (
            <div key={n.id} style={{ display: 'flex', gap: 12, padding: 10, borderRadius: 10, background: '#f0fdfa', border: '1px solid var(--line)' }}>
              <span className="quick-icon" style={{ width: 32, height: 32 }}><n.Icon /></span>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 12, display: 'block' }}>{n.title}</b>
                <small style={{ color: '#777382', fontSize: 11 }}>{n.desc}</small>
                <div style={{ fontSize: 10, color: '#aaa5b1', marginTop: 4 }}>{n.time}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button className="button button-outline button-small" onClick={() => setNotifOpen(false)}>Mark all read</button>
          <button className="button button-primary button-small" onClick={() => setNotifOpen(false)}>Done</button>
        </div>
      </Modal>
    </main>
  )
}