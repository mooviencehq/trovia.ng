'use client'
import { PageHeader } from '@/components/app-ui'
import { WithdrawPanel } from '@/components/money'
export default function Page() {
  return (
    <div>
      <PageHeader title="Billing & payouts" description="Your bank account for refunds and withdrawals from your wallet." />
      <WithdrawPanel />
    </div>
  )
}
