'use client'

import { SettingsTabs } from './account'

export function SettingsPage({ role, tab }: { role: 'platform' | 'client' | 'artisan'; tab?: 'profile' | 'notifications' | 'security' | 'location' }) {
  return <SettingsTabs role={role} initial={tab} />
}
