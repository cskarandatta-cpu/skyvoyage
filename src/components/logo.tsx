import Link from 'next/link'
import { Plane } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="SkyVoyage home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-navy-700 shadow-md shadow-sky-500/30 transition-transform group-hover:-rotate-6">
        <Plane className="h-4.5 w-4.5 -rotate-45 text-white" strokeWidth={2.4} />
      </span>
      <span className={cn('text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-navy-900')}>
        Sky<span className="text-sky-500">Voyage</span>
      </span>
    </Link>
  )
}
