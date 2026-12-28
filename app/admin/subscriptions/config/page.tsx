'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Plan configuration" description="Prices, limits and trial settings for each plan." keys={["plans.prices","plans.freeApplicationLimit","plans.trialDays","fees.commissionRate","fees.reducedCommissionRate"]} /> }
