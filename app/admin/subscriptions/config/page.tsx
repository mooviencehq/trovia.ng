'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Plan configuration" description="Prices and limits for each plan." keys={["plans.prices","plans.freeApplicationLimit","fees.commissionRate","fees.reducedCommissionRate"]} /> }
