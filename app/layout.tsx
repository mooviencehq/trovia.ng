import { Analytics } from '@vercel/analytics/next'
import { Figtree } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })
import './globals.css'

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
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#008080' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${figtree.variable} font-sans antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
