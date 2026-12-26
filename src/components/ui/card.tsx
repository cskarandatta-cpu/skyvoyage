import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-3xl border border-navy-100/70 bg-white shadow-[0_1px_2px_rgba(11,26,59,0.04),0_8px_24px_-12px_rgba(11,26,59,0.12)]', className)}
      {...props}
    />
  )
}
