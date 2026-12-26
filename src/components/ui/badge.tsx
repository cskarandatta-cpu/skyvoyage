import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', {
  variants: {
    variant: {
      default: 'bg-navy-50 text-navy-700',
      sky: 'bg-sky-100 text-sky-600',
      success: 'bg-emerald-50 text-emerald-700',
      warn: 'bg-amber-50 text-amber-700',
      demo: 'bg-amber-100 text-amber-800 uppercase tracking-wider text-[10px]',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function Badge({ className, variant, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
