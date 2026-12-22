import { FeaturesPage } from '@/components/marketing/features-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Features — Trovia',
  description: "Find verified local artisans, compare quotes, chat and pay safely with escrow.",
}

export default function Page() {
  return <FeaturesPage />
}
