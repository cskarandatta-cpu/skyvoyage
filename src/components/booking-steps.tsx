import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = ['Flight', 'Passengers', 'Seats', 'Baggage & meals', 'Demo payment', 'Confirmation']

/** `pending` marks earlier steps that aren't complete yet (shown as upcoming). */
export function BookingSteps({ current, pending = [] }: { current: number; pending?: number[] }) {
  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-2" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const done = i < current && !pending.includes(i)
        const active = i === current
        return (
          <li key={label} className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span
              aria-current={active ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs font-semibold transition-colors',
                active ? 'bg-white text-navy-950 shadow-lg' : done ? 'text-white' : 'text-navy-300',
              )}
            >
              <span
                className={cn(
                  'grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold',
                  active ? 'bg-sky-500 text-white' : done ? 'bg-sky-400/30 text-sky-200' : 'bg-white/10 text-navy-300',
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={cn(!active && 'hidden md:inline')}>{label}</span>
            </span>
            {i < STEPS.length - 1 && <span className={cn('h-px w-4 sm:w-8', done ? 'bg-sky-400/60' : 'bg-white/15')} />}
          </li>
        )
      })}
    </ol>
  )
}
