import { Analytics } from '@vercel/analytics/next'
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

import './globals.css'
import './marketing.css'
import { StoreProvider } from '@/lib/redux/store-provider'
import { PwaRuntime } from '@/components/pwa'

// Body/UI text and display headings
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-heading', display: 'swap' })

export const metadata: Metadata = {
  title: 'Trovia — Local talent. Real impact.',
  description: 'Find trusted local artisans and skilled professionals, or grow your services business with Trovia.',
  keywords: ['artisans', 'local services', 'plumbers', 'electricians', 'carpenters', 'Nigeria', 'hire professionals'],
  authors: [{ name: 'Trovia' }],
  openGraph: {
    title: 'Trovia — Local talent. Real impact.',
    description: 'Find trusted local artisans and skilled professionals, or grow your services business with Trovia.',
    url: 'https://trovia.app',
    siteName: 'Trovia',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: 'Trovia logo' }],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Trovia — Local talent. Real impact.',
    description: 'Find trusted local artisans and skilled professionals, or grow your services business with Trovia.',
    images: ['/logo.png'],
  },
  icons: {
    icon: [{ url: '/logo.png' }, { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    shortcut: '/logo.png',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, title: 'Trovia', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#008080' },
    { media: '(prefers-color-scheme: dark)', color: '#008080' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${body.variable} ${heading.variable} font-sans antialiased`}>
        <StoreProvider>
          {children}
        </StoreProvider>
        <PwaRuntime />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}