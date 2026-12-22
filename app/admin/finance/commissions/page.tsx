'use client'
import { AdminTransactions, FinanceSummary } from '@/components/admin-pages'
export default function Page() { return <AdminTransactions title="Commissions" description="Platform fees kept when escrow is released." type="COMMISSION" filters={[{ label: 'All', params: {} }]} /> }
