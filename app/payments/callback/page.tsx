'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'
import { naira } from '@/lib/format'
import { txLabel } from '@/components/domain'
import { useAppSelector } from '@/lib/redux/store'
import { homePathFor } from '@/lib/auth/session'

/** Where Paystack sends people back to. Confirms the payment with the API, then returns them to the app. */
function Callback() {
  const params = useSearchParams()
  const router = useRouter()
  const user = useAppSelector((s) => s.auth.user)
  const reference = params.get('reference') || params.get('trxref')
  const [state, setState] = useState<'checking' | 'success' | 'failed'>('checking')
  const [tx, setTx] = useState<any>(null)
  const [message, setMessage] = useState('')

  const nextParam = params.get('next')
  const next = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : homePathFor(user?.accountType)

  useEffect(() => {
    if (!reference) {
      setState('failed')
      setMessage('No payment reference was returned.')
      return
    }
    let tries = 0
    const check = async () => {
      try {
        const res: any = await api.get(`/payments/verify/${encodeURIComponent(reference)}`)
        const t = res.transaction || res
        setTx(t)
        if (t.status === 'SUCCESS') {
          setState('success')
          setTimeout(() => router.replace(next), 2500)
        } else if (t.status === 'PENDING' && tries++ < 5) {
          setTimeout(check, 2000)
        } else {
          setState('failed')
          setMessage(t.status === 'PENDING' ? 'Your bank hasn’t confirmed the payment yet. We’ll update your account as soon as it does.' : 'The payment didn’t go through. You have not been charged.')
        }
      } catch (err) {
        setState('failed')
        setMessage(errorMessage(err))
      }
    }
    check()
  }, [reference])

  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--canvas)' }}>
      <div className="empty-state" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 20, width: 'min(420px, 100%)' }}>
        {state === 'checking' && <><span className="empty-icon"><Loader2 className="spin" /></span><b>Confirming your payment…</b><p>This only takes a moment.</p></>}
        {state === 'success' && (
          <>
            <span className="empty-icon"><CheckCircle2 /></span>
            <b>Payment successful</b>
            <p>{tx ? `${txLabel(tx.type)} · ${naira(tx.amount)}` : 'Your account has been updated.'}</p>
            <button className="btn btn-primary" onClick={() => router.replace(next)}>Continue</button>
          </>
        )}
        {state === 'failed' && (
          <div className="error-state" style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
            <span className="empty-icon"><XCircle /></span>
            <b>Payment not completed</b>
            <p>{message}</p>
            <button className="btn btn-primary" onClick={() => router.replace(next)}>Back to Trovia</button>
          </div>
        )}
      </div>
    </main>
  )
}

export default function PaymentCallbackPage() {
  return <Suspense><Callback /></Suspense>
}
