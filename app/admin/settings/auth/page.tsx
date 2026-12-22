'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Authentication settings" description="Who can sign up, and how they prove who they are." keys={["auth.allowSelfRegistration","auth.requireEmailVerification"]} /> }
