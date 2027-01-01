'use client'

import { useEffect, useState } from 'react'
import { Download, Share, X } from 'lucide-react'

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

const DISMISS_KEY = 'trovia:install-dismissed'

/** Registers the service worker and shows a bar when the connection drops. Mounted once in the root layout. */
export function PwaRuntime() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as any).standalone)
    document.documentElement.classList.toggle('pwa-standalone', standalone)
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
    const update = () => setOffline(!navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  return offline ? <div className="offline-bar" role="status">You’re offline. Changes will fail until you reconnect.</div> : null
}

/** Offers "Add to home screen" on phones: the native prompt on Android, instructions on iOS. */
export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
    const dismissed = Number(localStorage.getItem(DISMISS_KEY) || 0)
    if (standalone || Date.now() - dismissed < 14 * 86_400_000) return

    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvent(e as InstallEvent)
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent)
    let t: ReturnType<typeof setTimeout> | undefined
    if (isIos) {
      setIos(true)
      t = setTimeout(() => setShow(true), 4000)
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      if (t) clearTimeout(t)
    }
  }, [])

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
    setShow(false)
  }

  const install = async () => {
    if (!event) return
    await event.prompt()
    await event.userChoice.catch(() => null)
    setEvent(null)
    setShow(false)
  }

  if (!show) return null
  return (
    <div className="install-banner" role="dialog" aria-label="Install Trovia">
      <img src="/icons/icon-192.png" alt="" />
      <span>
        <b>Install Trovia</b>
        <small>{ios ? <>Tap <Share size={12} style={{ verticalAlign: '-2px' }} /> then “Add to Home Screen”.</> : 'Faster access, full screen, works offline.'}</small>
      </span>
      {!ios && <button className="btn btn-white btn-sm" onClick={install}><Download /> Install</button>}
      <button className="x" onClick={dismiss} aria-label="Not now"><X /></button>
    </div>
  )
}
