import type { Metadata } from 'next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', style: ['normal', 'italic'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'SkyVoyage — Your Journey Begins Here', template: '%s · SkyVoyage' },
  description: 'Search flights, pick your seat, add baggage and meals, and manage your trips with SkyVoyage.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen font-sans">
        {children}
        <Toaster position="top-center" richColors closeButton toastOptions={{ className: 'rounded-2xl font-sans' }} />
      </body>
    </html>
  )
}
