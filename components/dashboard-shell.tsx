'use client'

import { KeyboardEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useDispatch } from 'react-redux'
import {
  Activity, ArrowRight, Ban, BarChart3, Bell, Bookmark, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, ClipboardList, Clock, CreditCard, Database, Eye, FileText, Filter, Flag,
  Gauge, Globe, GraduationCap, Hammer, History, Landmark, Layers, LayoutDashboard, LogOut, Map, MapPin, Megaphone,
  Menu, MessageCircle, Plug, Plus, Radar, Receipt, Scale, ScrollText, Search, Send, Settings, Shield, ShieldAlert,
  ShieldCheck, Sparkles, Star, Store, Tags, Truck, UserCog, UserRound, Users, Wallet, Wrench, X, XCircle,
  PartyPopper, Lock, type LucideIcon,
} from 'lucide-react'
import { useAppSelector } from '@/lib/redux/store'
import { endSession } from '@/lib/redux/auth.slice'
import { authService } from '@/lib/services/auth.service'
import { initialsOf } from '@/lib/auth/session'
import { FeedbackHost } from './app-ui'
import { InstallPrompt } from './pwa'
import { useApi, itemsOf } from '@/lib/hooks'
import api from '@/lib/api'
import { ago } from '@/lib/format'

type Role = 'platform' | 'client' | 'artisan' | 'apprentice'
type NavItem = { name: string; href: string; Icon: LucideIcon }
type NavGroup = { label: string; Icon: LucideIcon; items: NavItem[] }
type NavSection = { label: string; groups: NavGroup[] }

const ROLE_META: Record<Role, { badge: string; subtitle: string; base: string; profile: string; messages: string; notifications: string; settings: string }> = {
  platform: { badge: 'Admin', subtitle: 'Platform admin', base: '/admin', profile: '/admin/settings', messages: '/admin/communication/messages', notifications: '/admin/communication/announcements', settings: '/admin/settings' },
  client: { badge: 'Client', subtitle: 'Hiring workspace', base: '/client', profile: '/client/company-profile', messages: '/client/messages', notifications: '/client/notifications', settings: '/client/settings' },
  artisan: { badge: 'Worker', subtitle: 'Worker workspace', base: '/dashboard', profile: '/dashboard/profile', messages: '/dashboard/messages', notifications: '/dashboard/notifications', settings: '/dashboard/settings' },
  apprentice: { badge: 'Apprentice', subtitle: 'Apprentice workspace', base: '/apprentice', profile: '/apprentice/profile', messages: '/apprentice/messages', notifications: '/apprentice/notifications', settings: '/apprentice/settings' },
}

// Navigation labels and destinations are unchanged; only icons and grouping into sections are new.
const NAV: Record<Role, NavSection[]> = {
  platform: [
    { label: 'Main', groups: [
      { label: 'Overview', Icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/admin/overview', Icon: LayoutDashboard }] },
    ]},
    { label: 'Marketplace', groups: [
      { label: 'User management', Icon: Users, items: [
        { name: 'All users', href: '/admin/users', Icon: Users },
        { name: 'Workers / artisans', href: '/admin/users/workers', Icon: Hammer },
        { name: 'Clients / employers', href: '/admin/users/clients', Icon: Building2 },
        { name: 'Dual-role accounts', href: '/admin/users/dual-role', Icon: UserCog },
        { name: 'User verification', href: '/admin/users/verification', Icon: ShieldCheck },
        { name: 'Suspended accounts', href: '/admin/users/suspended', Icon: Ban },
      ]},
      { label: 'Job management', Icon: ClipboardList, items: [
        { name: 'All jobs', href: '/admin/jobs', Icon: ClipboardList },
        { name: 'Pending approval', href: '/admin/jobs/pending', Icon: Clock },
        { name: 'Active jobs', href: '/admin/jobs/active', Icon: Activity },
        { name: 'In-progress jobs', href: '/admin/jobs/in-progress', Icon: Truck },
        { name: 'Completed jobs', href: '/admin/jobs/completed', Icon: CheckCircle2 },
        { name: 'Reported jobs', href: '/admin/jobs/reported', Icon: Flag },
        { name: 'Featured jobs', href: '/admin/jobs/featured', Icon: Star },
        { name: 'External job feeds', href: '/admin/jobs/external-feeds', Icon: Globe },
        { name: 'Direct requests', href: '/admin/jobs/direct-requests', Icon: Send },
      ]},
      { label: 'Apprenticeships', Icon: GraduationCap, items: [
        { name: 'Overview', href: '/admin/apprenticeships', Icon: GraduationCap },
      ]},
      { label: 'Location management', Icon: MapPin, items: [
        { name: 'States', href: '/admin/locations/states', Icon: Map },
        { name: 'LGAs', href: '/admin/locations/lgas', Icon: MapPin },
        { name: 'Wards', href: '/admin/locations/wards', Icon: MapPin },
        { name: 'Communities', href: '/admin/locations/communities', Icon: Users },
        { name: 'Community radius', href: '/admin/locations/radius', Icon: Radar },
        { name: 'Location verification logs', href: '/admin/locations/verification-logs', Icon: ScrollText },
      ]},
      { label: 'Categories & skills', Icon: Tags, items: [
        { name: 'Job categories', href: '/admin/categories', Icon: Tags },
        { name: 'Subcategories', href: '/admin/categories/subcategories', Icon: Layers },
        { name: 'Skills management', href: '/admin/categories/skills', Icon: Wrench },
        { name: 'Featured categories', href: '/admin/categories/featured', Icon: Star },
        { name: 'CV templates (CMS)', href: '/admin/cv/templates', Icon: FileText },
        { name: 'Invoice templates (CMS)', href: '/admin/invoices/templates', Icon: FileText },
      ]},
      { label: 'Applications & matching', Icon: Sparkles, items: [
        { name: 'Job applications', href: '/admin/applications', Icon: FileText },
        { name: 'Matching activity', href: '/admin/matching/activity', Icon: Activity },
        { name: 'AI recommendations', href: '/admin/matching/ai', Icon: Sparkles },
        { name: 'Matching configuration', href: '/admin/matching/config', Icon: Settings },
        { name: 'Saved searches & alerts', href: '/admin/matching/saved-searches', Icon: Search },
      ]},
    ]},
    { label: 'Trust & comms', groups: [
      { label: 'Communication', Icon: MessageCircle, items: [
        { name: 'Messages monitoring', href: '/admin/communication/messages', Icon: MessageCircle },
        { name: 'Reports', href: '/admin/reports', Icon: FileText },
        { name: 'Announcements', href: '/admin/communication/announcements', Icon: Megaphone },
        { name: 'Push notifications', href: '/admin/communication/push', Icon: Send },
      ]},
      { label: 'Trust & safety', Icon: Shield, items: [
        { name: 'Verification management', href: '/admin/trust/verification', Icon: ShieldCheck },
        { name: 'Reviews & ratings', href: '/admin/trust/reviews', Icon: Star },
        { name: 'Trust scores', href: '/admin/trust/scores', Icon: Gauge },
        { name: 'Complaints', href: '/admin/trust/complaints', Icon: ShieldAlert },
        { name: 'Dispute resolution', href: '/admin/disputes', Icon: Scale },
        { name: 'Moderation queue', href: '/admin/trust/moderation', Icon: Filter },
      ]},
    ]},
    { label: 'Finance', groups: [
      { label: 'Financial management', Icon: Wallet, items: [
        { name: 'Transactions', href: '/admin/transactions', Icon: CreditCard },
        { name: 'Commissions', href: '/admin/finance/commissions', Icon: Receipt },
        { name: 'Withdrawals', href: '/admin/finance/withdrawals', Icon: Landmark },
        { name: 'Deposits', href: '/admin/finance/deposits', Icon: Wallet },
        { name: 'Subscriptions', href: '/admin/finance/subscriptions', Icon: CreditCard },
        { name: 'Featured listings', href: '/admin/finance/featured-listings', Icon: Star },
        { name: 'Revenue reports', href: '/admin/finance/revenue', Icon: BarChart3 },
        { name: 'Payment providers', href: '/admin/finance/payment-providers', Icon: Plug },
        { name: 'Payment settings', href: '/admin/finance/payment-settings', Icon: Settings },
      ]},
      { label: 'Subscription management', Icon: Store, items: [
        { name: 'Free plan', href: '/admin/subscriptions/free', Icon: Store },
        { name: 'Professional plan', href: '/admin/subscriptions/professional', Icon: Store },
        { name: 'Business plan', href: '/admin/subscriptions/business', Icon: Building2 },
        { name: 'Subscribers', href: '/admin/subscriptions/subscribers', Icon: Users },
        { name: 'Plan configuration', href: '/admin/subscriptions/config', Icon: Settings },
      ]},
    ]},
    { label: 'System', groups: [
      { label: 'External integrations', Icon: Plug, items: [
        { name: 'Jobberman integration', href: '/admin/integrations/jobberman', Icon: Globe },
        { name: 'Hot Nigerian Jobs', href: '/admin/integrations/hotnigerianjobs', Icon: Globe },
        { name: 'External feed management', href: '/admin/integrations/feeds', Icon: Database },
        { name: 'API integration logs', href: '/admin/integrations/logs', Icon: ScrollText },
      ]},
      { label: 'Platform configuration', Icon: Settings, items: [
        { name: 'General settings', href: '/admin/settings', Icon: Settings },
        { name: 'Authentication settings', href: '/admin/settings/auth', Icon: ShieldCheck },
        { name: 'Security settings', href: '/admin/settings/security', Icon: Lock },
        { name: 'Notification settings', href: '/admin/settings/notifications', Icon: Bell },
        { name: 'AI moderation settings', href: '/admin/settings/ai-moderation', Icon: Sparkles },
        { name: 'System logs', href: '/admin/settings/system-logs', Icon: ScrollText },
        { name: 'Audit logs', href: '/admin/settings/audit-logs', Icon: History },
        { name: 'Admin roles & permissions', href: '/admin/settings/roles', Icon: UserCog },
      ]},
    ]},
  ],
  client: [
    { label: 'Workspace', groups: [
      { label: 'Overview', Icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/client/overview', Icon: LayoutDashboard }] },
      { label: 'Job management', Icon: ClipboardList, items: [
        { name: 'Find a pro', href: '/client/find-pro', Icon: Search },
        { name: 'Post a job', href: '/client/post-job', Icon: Plus },
        { name: 'Invoices', href: '/client/invoices', Icon: FileText },
        { name: 'My jobs', href: '/client/my-jobs', Icon: ClipboardList },
        { name: 'Active jobs', href: '/client/jobs/active', Icon: Activity },
        { name: 'Draft jobs', href: '/client/jobs/drafts', Icon: FileText },
        { name: 'In-progress jobs', href: '/client/jobs/in-progress', Icon: Truck },
        { name: 'Completed jobs', href: '/client/jobs/completed', Icon: CheckCircle2 },
        { name: 'Cancelled jobs', href: '/client/jobs/cancelled', Icon: XCircle },
        { name: 'Featured jobs', href: '/client/jobs/featured', Icon: Star },
      ]},
      { label: 'Recruitment', Icon: Users, items: [
        { name: 'Applications', href: '/client/applications', Icon: FileText },
        { name: 'Shortlisted workers', href: '/client/recruitment/shortlisted', Icon: Star },
        { name: 'Hired workers', href: '/client/recruitment/hired', Icon: Users },
        { name: 'Saved workers', href: '/client/recruitment/saved', Icon: Bookmark },
        { name: 'Recently viewed', href: '/client/recruitment/recent', Icon: Eye },
      ]},
      { label: 'Communication', Icon: MessageCircle, items: [
        { name: 'Messages', href: '/client/messages', Icon: MessageCircle },
        { name: 'Notifications', href: '/client/notifications', Icon: Bell },
      ]},
      { label: 'Financial management', Icon: Wallet, items: [
        { name: 'Wallet', href: '/client/payments', Icon: Wallet },
        { name: 'Fund wallet', href: '/client/payments/fund', Icon: Plus },
        { name: 'Transactions', href: '/client/payments/transactions', Icon: CreditCard },
        { name: 'Payment history', href: '/client/payments/history', Icon: History },
        { name: 'Subscription plans', href: '/client/payments/subscriptions', Icon: Store },
        { name: 'Billing', href: '/client/payments/billing', Icon: Receipt },
      ]},
    ]},
    { label: 'Account', groups: [
      { label: 'Trust & profile', Icon: ShieldCheck, items: [
        { name: 'Employer profile', href: '/client/company-profile', Icon: Building2 },
        { name: 'Business page', href: '/client/business-page', Icon: Globe },
        { name: 'Verification', href: '/client/verification', Icon: ShieldCheck },
        { name: 'Reviews & ratings', href: '/client/reviews', Icon: Star },
        { name: 'Hiring history', href: '/client/hiring-history', Icon: ClipboardList },
      ]},
      { label: 'Settings', Icon: Settings, items: [
        { name: 'Account settings', href: '/client/settings', Icon: Settings },
        { name: 'Security', href: '/client/settings/security', Icon: Lock },
        { name: 'Notification preferences', href: '/client/settings/notifications', Icon: Bell },
      ]},
    ]},
  ],
  artisan: [
    { label: 'Workspace', groups: [
      { label: 'Overview', Icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/dashboard/overview', Icon: LayoutDashboard }] },
      { label: 'Find work', Icon: Search, items: [
        { name: 'Discover', href: '/dashboard/find-work', Icon: Search },
        { name: 'Recommended', href: '/dashboard/find-work/recommended', Icon: Sparkles },
        { name: 'External', href: '/dashboard/find-work/external', Icon: Globe },
      ]},
      { label: 'Applications', Icon: FileText, items: [
        { name: 'All', href: '/dashboard/applications', Icon: FileText },
        { name: 'Ongoing', href: '/dashboard/applications/ongoing', Icon: Activity },
        { name: 'Completed', href: '/dashboard/applications/completed', Icon: CheckCircle2 },
        { name: 'Saved', href: '/dashboard/applications/saved', Icon: Bookmark },
      ]},
      { label: 'Work & earnings', Icon: Wallet, items: [
        { name: 'Work progress', href: '/dashboard/work', Icon: Activity },
        { name: 'Earnings', href: '/dashboard/earnings', Icon: Wallet },
        { name: 'Invoices', href: '/dashboard/invoices', Icon: FileText },
      ]},
      { label: 'Apprentices', Icon: GraduationCap, items: [
        { name: 'Manage', href: '/dashboard/apprentices', Icon: GraduationCap },
      ]},
      { label: 'Communication', Icon: MessageCircle, items: [
        { name: 'Messages', href: '/dashboard/messages', Icon: MessageCircle },
        { name: 'Notifications', href: '/dashboard/notifications', Icon: Bell },
      ]},
    ]},
    { label: 'Account', groups: [
      { label: 'Profile', Icon: UserRound, items: [
        { name: 'Profile', href: '/dashboard/profile', Icon: UserRound },
        { name: 'Business page', href: '/dashboard/business-page', Icon: Globe },
        { name: 'Skills', href: '/dashboard/profile/skills', Icon: Wrench },
        { name: 'Portfolio', href: '/dashboard/profile/portfolio', Icon: BriefcaseBusiness },
        { name: 'Experience', href: '/dashboard/profile/experience', Icon: GraduationCap },
        { name: 'CV builder', href: '/dashboard/cv', Icon: FileText },
        { name: 'Availability', href: '/dashboard/profile/availability', Icon: CalendarDays },
        { name: 'Verification', href: '/dashboard/profile/verification', Icon: ShieldCheck },
        { name: 'Reviews', href: '/dashboard/profile/reviews', Icon: Star },
      ]},
      { label: 'Settings', Icon: Settings, items: [
        { name: 'Account', href: '/dashboard/settings', Icon: Settings },
        { name: 'Security', href: '/dashboard/settings/security', Icon: Lock },
        { name: 'Location', href: '/dashboard/settings/location', Icon: MapPin },
        { name: 'Notifications', href: '/dashboard/settings/notifications', Icon: Bell },
      ]},
    ]},
  ],
  apprentice: [
    { label: 'Workspace', groups: [
      { label: 'Overview', Icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/apprentice/overview', Icon: LayoutDashboard }] },
      { label: 'My apprenticeship', Icon: GraduationCap, items: [
        { name: 'Status', href: '/apprentice/overview', Icon: GraduationCap },
        { name: 'Invoices', href: '/apprentice/invoices', Icon: FileText },
      ]},
      { label: 'Find a mentor', Icon: Search, items: [
        { name: 'Browse professionals', href: '/apprentice/professionals', Icon: Search },
      ]},
      { label: 'Communication', Icon: MessageCircle, items: [
        { name: 'Messages', href: '/apprentice/messages', Icon: MessageCircle },
        { name: 'Notifications', href: '/apprentice/notifications', Icon: Bell },
      ]},
    ]},
    { label: 'Account', groups: [
      { label: 'Profile', Icon: UserRound, items: [
        { name: 'Profile', href: '/apprentice/profile', Icon: UserRound },
      ]},
      { label: 'Settings', Icon: Settings, items: [
        { name: 'Account', href: '/apprentice/settings', Icon: Settings },
      ]},
    ]},
  ],
}

type Counts = { attention: Record<string, number>; tabs: Record<string, number> }

/** Sidebar badges (things waiting for you) and tab counts (how many are in each list), from live data. */
function navCounts(role: Role, d: any, messages: number, notifications: number): Counts {
  if (!d) return { attention: {}, tabs: {} }
  if (role === 'platform') {
    const attention = {
      '/admin/jobs/pending': d.pendingJobs,
      '/admin/jobs/reported': d.reportedJobs,
      '/admin/users/verification': d.pendingVerifications,
      '/admin/trust/verification': d.pendingVerifications,
      '/admin/reports': d.openReports,
      '/admin/disputes': d.openDisputes,
      '/admin/finance/withdrawals': d.pendingWithdrawals,
      '/admin/communication/messages': messages,
    }
    return { attention, tabs: attention }
  }
  if (role === 'client') {
    const attention = { '/client/applications': d.applicationsToReview, '/client/messages': messages, '/client/notifications': notifications }
    return {
      attention,
      tabs: {
        ...attention,
        '/client/jobs/active': d.openJobs,
        '/client/jobs/drafts': d.draftJobs,
        '/client/jobs/in-progress': d.inProgressJobs,
        '/client/jobs/completed': d.completedJobs,
        '/client/jobs/cancelled': d.cancelledJobs,
        '/client/jobs/featured': d.featuredJobs,
        '/client/recruitment/shortlisted': d.shortlistedByClient,
        '/client/recruitment/hired': d.hiredByClient,
      },
    }
  }
  const todo = (d.checklist || []).filter((c: any) => !c.done)
  const attention: Record<string, number> = { '/dashboard/messages': messages, '/dashboard/notifications': notifications, '/dashboard/work': d.activeWork }
  for (const c of todo) attention[c.href] = (attention[c.href] || 0) + 1
  return {
    attention,
    tabs: {
      '/dashboard/messages': messages,
      '/dashboard/notifications': notifications,
      '/dashboard/applications': d.applications,
      '/dashboard/applications/ongoing': d.activeWork,
      '/dashboard/applications/completed': d.completedWork,
      '/dashboard/work': d.activeWork,
    },
  }
}

// Phone tab bar: the four places each actor visits most, plus "More" for the full menu.
const BOTTOM: Record<Role, { name: string; href: string; Icon: LucideIcon; match: string[]; badge?: 'messages' | 'notifications'; accent?: boolean }[]> = {
  artisan: [
    { name: 'Home', href: '/dashboard/overview', Icon: LayoutDashboard, match: ['/dashboard/overview'] },
    { name: 'Find work', href: '/dashboard/find-work', Icon: Search, match: ['/dashboard/find-work'] },
    { name: 'My work', href: '/dashboard/work', Icon: BriefcaseBusiness, match: ['/dashboard/work', '/dashboard/applications', '/dashboard/my-jobs'] },
    { name: 'Messages', href: '/dashboard/messages', Icon: MessageCircle, match: ['/dashboard/messages'], badge: 'messages' },
  ],
  client: [
    { name: 'Home', href: '/client/overview', Icon: LayoutDashboard, match: ['/client/overview'] },
    { name: 'My jobs', href: '/client/my-jobs', Icon: ClipboardList, match: ['/client/my-jobs', '/client/jobs', '/client/applications'] },
    { name: 'Post', href: '/client/post-job', Icon: Plus, match: ['/client/post-job'], accent: true },
    { name: 'Messages', href: '/client/messages', Icon: MessageCircle, match: ['/client/messages'], badge: 'messages' },
  ],
  apprentice: [
    { name: 'Home', href: '/apprentice/overview', Icon: LayoutDashboard, match: ['/apprentice/overview'] },
    { name: 'Invoices', href: '/apprentice/invoices', Icon: FileText, match: ['/apprentice/invoices'] },
    { name: 'Messages', href: '/apprentice/messages', Icon: MessageCircle, match: ['/apprentice/messages'], badge: 'messages' },
  ],
  platform: [
    { name: 'Home', href: '/admin/overview', Icon: LayoutDashboard, match: ['/admin/overview'] },
    { name: 'Users', href: '/admin/users', Icon: Users, match: ['/admin/users'] },
    { name: 'Jobs', href: '/admin/jobs', Icon: ClipboardList, match: ['/admin/jobs', '/admin/applications'] },
    { name: 'Money', href: '/admin/transactions', Icon: Wallet, match: ['/admin/transactions', '/admin/finance'] },
  ],
}

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close() }
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, close])
  return ref
}

export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const meta = ROLE_META[role]
  const sections = NAV[role]
  const groups = useMemo(() => sections.flatMap((s) => s.groups), [sections])
  const allItems = useMemo(() => groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label }))), [groups])

  // Longest matching href wins, so /admin/jobs/pending doesn't light up "All jobs".
  const activeItem = useMemo(() => {
    const matches = allItems.filter((n) => pathname === n.href || pathname.startsWith(n.href + '/'))
    return matches.sort((a, b) => b.href.length - a.href.length)[0]
  }, [allItems, pathname])
  const activeGroup = groups.find((g) => g.label === activeItem?.group) || groups[0]

  const [mobileNav, setMobileNav] = useState(false)
  const [menu, setMenu] = useState<'profile' | 'notifications' | null>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [pendingTab, setPendingTab] = useState<string | null>(null)
  const [welcome, setWelcome] = useState(false)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)

  // Unread counts refresh every 30s while the tab is visible.
  const unreadMessages = useApi<{ count: number }>('/messages/unread-count', undefined, { poll: 30000 })
  const unreadNotes = useApi<{ count: number }>('/notifications/unread-count', undefined, { poll: 30000 })
  const latestNotes = useApi<any>(menu === 'notifications' ? '/notifications' : null, { limit: 6 })
  const msgCount = unreadMessages.data?.count || 0
  const noteCount = unreadNotes.data?.count || 0
  // Live numbers for the sidebar and tabs: admins see queues, others their own counts.
  const stats = useApi<any>(role === 'platform' ? '/admin/nav-counts' : '/users/me/dashboard-stats', undefined, { poll: 60000 })
  const counts = useMemo(() => navCounts(role, stats.data, msgCount, noteCount), [role, stats.data, msgCount, noteCount])

  const profileRef = useDismiss(menu === 'profile', () => setMenu(null))
  const notifRef = useDismiss(menu === 'notifications', () => setMenu(null))
  const searchWrapRef = useDismiss(searchOpen, () => setSearchOpen(false))

  const isDual = user?.accountType === 'BOTH'
  const firstName = user?.fullName?.split(' ')[0]

  useEffect(() => { setPendingTab(null); setMobileNav(false); setMenu(null) }, [pathname])

  useEffect(() => {
    // Shown once after sign-up verification (?welcome=1).
    const params = new URLSearchParams(window.location.search)
    if (params.get('welcome') === '1') {
      setWelcome(true)
      params.delete('welcome')
      const qs = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''))
    }
  }, [])

  // "/" or Ctrl/Cmd+K focuses page search.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        searchRef.current?.focus()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allItems.slice(0, 8)
    return allItems.filter((i) => `${i.name} ${i.group}`.toLowerCase().includes(q)).slice(0, 10)
  }, [allItems, query])

  const go = (href: string) => { router.push(href); setMobileNav(false); setSearchOpen(false); setQuery('') }

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
    else if (e.key === 'Enter' && results[cursor]) { e.preventDefault(); go(results[cursor].href); searchRef.current?.blur() }
    else if (e.key === 'Escape') { setSearchOpen(false); searchRef.current?.blur() }
  }

  const logout = async () => {
    setLoggingOut(true)
    try { await authService.logout() } catch { /* token may already be invalid */ }
    endSession(dispatch)
    router.replace('/login')
  }

  const switchTo = (target: 'artisan' | 'client') => {
    if (target !== role) router.push(target === 'client' ? '/client/overview' : '/dashboard/overview')
  }

  const profileCta = role === 'client' ? 'Complete employer profile' : role === 'artisan' ? 'Complete your profile' : 'Review platform settings'

  return (
    <div className="dashboard-layout" data-actor={role}>
      <aside className={`dashboard-sidebar ${mobileNav ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-head">
          <Link href={`${meta.base}/overview`} className="brand"><img src="/logo.png" alt="" className="brand-logo" /><span>Trovia</span></Link>
          <span className="sidebar-badge">{meta.badge}</span>
          <button className="sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X /></button>
        </div>

        {isDual && (
          <div className="workspace-switch" role="group" aria-label="Switch workspace">
            <button aria-pressed={role === 'artisan'} onClick={() => switchTo('artisan')}><Hammer /> Work</button>
            <button aria-pressed={role === 'client'} onClick={() => switchTo('client')}><BriefcaseBusiness /> Hire</button>
          </div>
        )}

        <nav className="sidebar-scroll">
          {sections.map((section, si) => (
            <div key={section.label}>
              {si > 0 && <div className="sidebar-divider" />}
              <div className="sidebar-section-label">{section.label}</div>
              <div className="sidebar-nav">
                {section.groups.map((g) => {
                  const current = activeGroup.label === g.label
                  return (
                    <button
                      key={g.label}
                      className="sidebar-link"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => go(g.items[0].href)}
                      title={g.label}
                    >
                      <g.Icon /><span>{g.label}</span>
                      {(() => {
                        if (g.label === 'Profile' || g.label === 'Settings') return null
                        const n = g.items.reduce((sum, i) => sum + (counts.attention[i.href] || 0), 0)
                        return n > 0 ? <span className="count count-alert" aria-label={`${n} need attention`}>{n > 99 ? '99+' : n}</span> : null
                      })()}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-help">
          <b>Need a hand?</b>
          <p>Guides and answers for every part of Trovia.</p>
          <Link href="/features#faq">Visit help centre <ArrowRight /></Link>
        </div>

        <div className="sidebar-user">
          <button className="sidebar-user-main" onClick={() => go(meta.profile)}>
            <span className="avatar">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initialsOf(user?.fullName)}</span>
            <span style={{ minWidth: 0 }}><b>{user?.fullName || 'Your account'}</b><small>{user?.email || meta.subtitle}</small></span>
          </button>
          <button className="sidebar-user-out" onClick={() => setLogoutOpen(true)} aria-label="Log out" title="Log out"><LogOut /></button>
        </div>
      </aside>

      {mobileNav && <button className="mobile-nav-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)} />}

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button className="icon-button nav-toggle" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu /></button>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href={`${meta.base}/overview`}>{meta.badge}</Link>
            <ChevronRight aria-hidden />
            {activeGroup.items.length > 1 && <><span>{activeGroup.label}</span><ChevronRight aria-hidden /></>}
            <b>{activeItem?.name || 'Dashboard'}</b>
          </nav>

          <div className="topbar-search" ref={searchWrapRef}>
            <Search aria-hidden />
            <input
              ref={searchRef}
              value={query}
              placeholder="Jump to a page…"
              aria-label="Search pages"
              onFocus={() => { setSearchOpen(true); setCursor(0) }}
              onChange={(e) => { setQuery(e.target.value); setCursor(0); setSearchOpen(true) }}
              onKeyDown={onSearchKey}
            />
            <kbd>/</kbd>
            {searchOpen && (
              <div className="search-results" role="listbox">
                {results.length === 0 ? <p>No pages match &ldquo;{query}&rdquo;</p> : results.map((r, i) => (
                  <button key={r.href} role="option" aria-selected={i === cursor} data-active={i === cursor} onMouseEnter={() => setCursor(i)} onClick={() => go(r.href)}>
                    <r.Icon /> {r.name} <small>{r.group}</small>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="topbar-tools">
            <button className="icon-button" aria-label={`Messages${msgCount ? `, ${msgCount} unread` : ''}`} title="Messages" onClick={() => go(meta.messages)}><MessageCircle />{msgCount > 0 && <span className="icon-badge">{msgCount > 9 ? '9+' : msgCount}</span>}</button>
            <div className="popover-anchor" ref={notifRef}>
              <button className="icon-button" aria-label={`Notifications${noteCount ? `, ${noteCount} unread` : ''}`} title="Notifications" aria-expanded={menu === 'notifications'} onClick={() => setMenu(menu === 'notifications' ? null : 'notifications')}><Bell />{noteCount > 0 && <span className="icon-badge">{noteCount > 9 ? '9+' : noteCount}</span>}</button>
              {menu === 'notifications' && (
                <div className="menu notif-menu">
                  <div className="menu-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <b>Notifications</b>
                    {noteCount > 0 && <button className="link-btn" style={{ width: 'auto', padding: 0, fontSize: 12 }} onClick={async () => { await api.patch('/notifications/read-all').catch(() => {}); unreadNotes.reload(); latestNotes.reload() }}>Mark all read</button>}
                  </div>
                  {itemsOf(latestNotes.data).length === 0 ? (
                    <div className="notif-empty"><Bell /><span>{latestNotes.loading ? 'Loading…' : 'No notifications yet'}</span></div>
                  ) : itemsOf(latestNotes.data).map((n: any) => (
                    <button key={n.id} onClick={async () => { if (!n.readAt) await api.patch(`/notifications/${n.id}/read`).catch(() => {}); unreadNotes.reload(); go(n.data?.threadId ? meta.messages : meta.notifications) }} style={{ alignItems: 'flex-start' }}>
                      {!n.readAt ? <span className="unread-dot" style={{ marginTop: 6 }} /> : <span style={{ width: 8 }} />}
                      <span style={{ display: 'grid', gap: 2, textAlign: 'left', minWidth: 0 }}>
                        <b style={{ fontSize: 13 }}>{n.title}</b>
                        <small style={{ color: 'var(--ink-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 240 }}>{n.body}</small>
                        <small style={{ color: 'var(--ink-400)', fontSize: 11 }}>{ago(n.createdAt)}</small>
                      </span>
                    </button>
                  ))}
                  <hr />
                  <button onClick={() => go(meta.notifications)}>View all notifications <ArrowRight style={{ marginLeft: 'auto' }} /></button>
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <div className="popover-anchor" ref={profileRef}>
              <button className="profile-trigger" aria-label="Account menu" aria-expanded={menu === 'profile'} onClick={() => setMenu(menu === 'profile' ? null : 'profile')}>
                <span className="avatar">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initialsOf(user?.fullName)}</span>
                <span><b>{firstName || 'Account'}</b><small>{meta.subtitle}</small></span>
                <ChevronDown />
              </button>
              {menu === 'profile' && (
                <div className="menu" role="menu">
                  <div className="menu-head"><b>{user?.fullName}</b><small>{user?.email || user?.phone}</small></div>
                  <button role="menuitem" onClick={() => go(meta.profile)}><UserRound /> {role === 'platform' ? 'Admin settings' : 'My profile'}</button>
                  <button role="menuitem" onClick={() => go(meta.settings)}><Settings /> Account settings</button>
                  <button role="menuitem" onClick={() => go(`${meta.base}/settings/security`)}><Lock /> Password & security</button>
                  {isDual && (
                    <button role="menuitem" onClick={() => switchTo(role === 'client' ? 'artisan' : 'client')}>
                      {role === 'client' ? <Hammer /> : <BriefcaseBusiness />} Switch to {role === 'client' ? 'worker' : 'hiring'} workspace
                    </button>
                  )}
                  <hr />
                  <button role="menuitem" className="danger" onClick={() => { setMenu(null); setLogoutOpen(true) }}><LogOut /> Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {activeGroup.items.length > 1 && (
          <div className="dashboard-tabs-wrap">
            <div className="dashboard-tabs" role="tablist" aria-label={activeGroup.label}>
              {activeGroup.items.map(({ name, href, Icon }) => {
                const on = pendingTab ? pendingTab === name : activeItem?.name === name
                return (
                  <button key={href} role="tab" aria-selected={on} className={on ? 'tab-active' : ''} onClick={() => { setPendingTab(name); go(href) }}>
                    <Icon /><span>{name}</span>
                    {counts.tabs[href] > 0 && <span className="tab-count">{counts.tabs[href] > 99 ? '99+' : counts.tabs[href]}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {welcome && (
          <div className="context-banner" role="status">
            <PartyPopper />
            <span><b>Welcome to Trovia{firstName ? `, ${firstName}` : ''}!</b> Your account is verified and ready.</span>
            <button className="btn btn-primary btn-sm" onClick={() => { setWelcome(false); go(role === 'platform' ? meta.profile : `/onboarding?as=${role === 'client' ? 'client' : 'worker'}`) }}>{profileCta}</button>
            <button className="banner-close" aria-label="Dismiss" onClick={() => setWelcome(false)}><X /></button>
          </div>
        )}

        <main className="dashboard-content">
          {children}
          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} Trovia Technologies</span>
            <span>Made for the people who get things done <span className="footer-heart">♥</span></span>
            <Link href="/features#faq"><CircleHelp size={13} style={{ verticalAlign: '-2px' }} /> Help & support</Link>
          </footer>
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {BOTTOM[role].map((t) => {
          const on = t.match.some((m) => pathname === m || pathname.startsWith(m + '/'))
          const count = t.badge === 'messages' ? msgCount : 0
          return (
            <button key={t.href} onClick={() => go(t.href)} className={`${on ? 'bottom-active' : ''} ${t.accent ? 'bottom-accent' : ''}`} aria-current={on ? 'page' : undefined}>
              <t.Icon /><span>{t.name}</span>
              {count > 0 && <i className="bottom-badge">{count > 9 ? '9+' : count}</i>}
            </button>
          )
        })}
        <button onClick={() => setMobileNav(true)} aria-label="More sections" className={mobileNav ? 'bottom-active' : ''}>
          <Menu /><span>More</span>
          {noteCount > 0 && <i className="bottom-badge">{noteCount > 9 ? '9+' : noteCount}</i>}
        </button>
      </nav>

      <FeedbackHost />
      <InstallPrompt />

      {logoutOpen && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget && !loggingOut) setLogoutOpen(false) }}>
          <section className="action-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title">
            <button className="modal-close" aria-label="Close" onClick={() => setLogoutOpen(false)}><X /></button>
            <div className="modal-icon danger"><LogOut /></div>
            <h2 id="logout-title">Log out of Trovia?</h2>
            <p>You&apos;ll need to sign in again to access your {meta.badge.toLowerCase()} workspace.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setLogoutOpen(false)} disabled={loggingOut}>Cancel</button>
              <button className="btn btn-danger" onClick={logout} disabled={loggingOut}>{loggingOut ? 'Logging out…' : 'Log out'}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default DashboardShell
