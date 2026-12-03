'use client'

import { useState } from 'react'
import { Bell, Check, Lock, Save, Settings, Shield, User } from 'lucide-react'

export function SettingsPage({ role }: { role: 'platform' | 'client' | 'artisan' }) {
  const [saved, setSaved] = useState(false)
  const [tab, setTab] = useState('profile')
  const tabs = [
    { id: 'profile', label: 'Profile', Icon: User },
    { id: 'notifications', label: 'Notifications', Icon: Bell },
    { id: 'security', label: 'Security', Icon: Lock },
    { id: 'preferences', label: 'Preferences', Icon: Settings },
  ]
  return (
    <div>
      <div className="dash-heading">
        <div><div className="date-line">Settings</div><h1>Account settings</h1><p>Manage your account, notifications and security.</p></div>
        <button className="button button-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }}><Save />Save changes</button>
      </div>
      {saved && <div role="status" className="toast-note">Settings saved successfully.</div>}
      <div className="dashboard-panels" style={{ gridTemplateColumns: '220px 1fr' }}>
        <article className="panel" style={{ padding: 8 }}>
          <div style={{ display: 'grid', gap: 4 }}>
            {tabs.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={tab === id ? 'nav-active' : ''} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: 0, background: tab === id ? '#e0f2f1' : 'transparent', color: tab === id ? 'var(--purple)' : '#777382', borderRadius: 9, fontSize: 12, fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </article>
        <article className="panel">
          {tab === 'profile' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ fontSize: 14, margin: 0 }}>Profile</h2>
              <div><label className="auth-label">Full name</label><input className="auth-input" defaultValue={role === 'artisan' ? 'Chinedu Okafor' : role === 'client' ? 'Tunde Adebayo' : 'Amara Okafor'} /></div>
              <div><label className="auth-label">Email</label><input className="auth-input" defaultValue={role === 'artisan' ? 'artisan@trovia.com' : role === 'client' ? 'client@trovia.com' : 'admin@trovia.com'} /></div>
              <div><label className="auth-label">Phone</label><input className="auth-input" defaultValue="+234 800 000 0000" /></div>
              <div><label className="auth-label">Location</label><input className="auth-input" defaultValue="Lagos, Nigeria" /></div>
            </div>
          )}
          {tab === 'notifications' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ fontSize: 14, margin: 0 }}>Notification preferences</h2>
              {['Email notifications', 'Push notifications', 'SMS alerts', 'Weekly digest', 'Marketing updates'].map((l) => (
                <label key={l} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)', fontSize: 12 }}>
                  <span>{l}</span>
                  <input type="checkbox" defaultChecked style={{ accentColor: 'var(--purple)' }} />
                </label>
              ))}
            </div>
          )}
          {tab === 'security' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ fontSize: 14, margin: 0 }}>Security</h2>
              <div><label className="auth-label">Current password</label><input className="auth-input" type="password" placeholder="••••••••" /></div>
              <div><label className="auth-label">New password</label><input className="auth-input" type="password" placeholder="••••••••" /></div>
              <div><label className="auth-label">Confirm password</label><input className="auth-input" type="password" placeholder="••••••••" /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#777382', fontSize: 11 }}><Shield size={13} /> Two-factor authentication <button className="button button-outline button-small" style={{ marginLeft: 'auto' }}>Enable</button></div>
            </div>
          )}
          {tab === 'preferences' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ fontSize: 14, margin: 0 }}>Preferences</h2>
              <div><label className="auth-label">Language</label><select className="auth-input"><option>English</option><option>French</option><option>Yoruba</option></select></div>
              <div><label className="auth-label">Timezone</label><select className="auth-input"><option>Africa/Lagos (WAT)</option><option>UTC</option></select></div>
              <div><label className="auth-label">Currency</label><select className="auth-input"><option>NGN (₦)</option><option>USD ($)</option></select></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}><input type="checkbox" defaultChecked style={{ accentColor: 'var(--purple)' }} /> Dark mode (coming soon)</label>
            </div>
          )}
        </article>
      </div>
    </div>
  )
}