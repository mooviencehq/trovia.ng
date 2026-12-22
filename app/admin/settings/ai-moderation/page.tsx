'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="AI moderation settings" description="Automatic screening applied to new and edited jobs." keys={["moderation.requireJobApproval","moderation.blockedWords"]} /> }
