'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Community radius" description="How close is close enough for location checks and job matching." keys={["locations.verificationRadiusKm","locations.defaultJobRadiusKm"]} /> }
