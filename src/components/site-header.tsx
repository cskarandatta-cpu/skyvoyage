'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Heart, History, Home, Menu, Search, Settings, Ticket, UserRound, X } from 'lucide-react'
import { Logo } from './logo'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/flights', label: 'Search Flights', icon: Search },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/recent-searches', label: 'Recent Searches', icon: History },
  { href: '/trips', label: 'My Trips', icon: Ticket },
  { href: '/profile', label: 'My Profile', icon: UserRound },
  { href: '/account', label: 'My Account', icon: Settings },
] as const

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const light = overlay && !scrolled && !open

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        light ? 'bg-transparent' : 'border-b border-navy-100/60 bg-white/85 shadow-sm backdrop-blur-xl',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo light={light} />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                  light ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900',
                  pathname === item.href && (light ? 'bg-white/15 text-white' : 'bg-navy-50 text-navy-900'),
                )}
              >
                {item.label}
              </Link>
            ) : (
              null
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/account" className={cn('hidden rounded-full px-3.5 py-2 text-sm font-semibold sm:block', light ? 'text-white hover:bg-white/10' : 'text-navy-700 hover:bg-navy-50')}>Account</Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className={cn('grid h-10 w-10 place-items-center rounded-full lg:hidden', light ? 'text-white hover:bg-white/10' : 'text-navy-800 hover:bg-navy-50')}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="animate-fade-up border-t border-navy-100 bg-white px-4 pb-5 pt-2 lg:hidden">
          {NAV.map(({ href, label, icon: Icon }) =>
            href ? (
              <Link
                key={label}
                href={href}
                className={cn('flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-navy-800 hover:bg-navy-50', pathname === href && 'bg-navy-50')}
              >
                <Icon className="h-4.5 w-4.5 text-sky-500" /> {label}
              </Link>
            ) : null,
          )}
        </nav>
      )}
    </header>
  )
}
