import { HowItWorksPage } from '@/components/marketing/how-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'How it works — Trovia',
  description: "How hiring and getting hired works on Trovia, from sign-up and verification to payment.",
}

export default function Page() {
  return <HowItWorksPage />
}
