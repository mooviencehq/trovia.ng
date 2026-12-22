'use client'
import { SettingsGroup } from '@/components/admin-settings'
export default function Page() { return <SettingsGroup title="Payment settings" description="Fees and limits applied to every payment." keys={["fees.commissionRate","fees.reducedCommissionRate","payments.minimumDeposit","payments.minimumWithdrawal","fees.promotionPrices","fees.promotionDays"]} /> }
