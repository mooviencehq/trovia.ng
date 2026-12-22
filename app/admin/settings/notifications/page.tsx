'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Notification settings" description="Defaults for members who haven’t chosen their own." keys={["notifications.defaults"]} /> }
