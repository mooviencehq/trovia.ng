'use client'
import { SettingsTabs } from '@/components/account'
import { SettingsGroup } from '@/components/admin-settings'
import { PageHeader } from '@/components/app-ui'

export default function Page() {
  return (
    <div>
      <PageHeader title="Security settings" description="Platform sign-in rules, and the password for your own admin account." />
      <SettingsGroup header={false} title="Sign-in rules" keys={['auth.requireEmailVerification', 'auth.allowSelfRegistration']} />
      <div style={{ marginTop: 16 }}><SettingsTabs role="platform" initial="security" /></div>
    </div>
  )
}
