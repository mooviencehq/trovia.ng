import { PricingPage } from '@/components/marketing/pricing-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing — Trovia',
  description: "Start free. Upgrade to Professional or Business when you're ready to grow.",
}

export default function Page() {
  return <PricingPage />
}
