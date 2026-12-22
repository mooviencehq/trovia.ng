'use client'
import { PageHeader } from '@/components/app-ui'
import { WithdrawPanel } from '@/components/money'
export default function Page() {
  return (
    <div>
      <PageHeader title="Withdraw" description="Send your earnings to any Nigerian bank account." />
      <WithdrawPanel />
    </div>
  )
}
