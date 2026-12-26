'use client'

import { Suspense } from 'react'
import { MarketingFrame } from '@/components/marketing/chrome'
import { FindPro } from '@/components/client-pages'

export default function Page() {
  return (
    <MarketingFrame>
      <section className="mk-section">
        <div className="mk-wrap">
          <Suspense fallback={<div>Loading...</div>}>
            <FindPro publicMode />
          </Suspense>
        </div>
      </section>
    </MarketingFrame>
  )
}
