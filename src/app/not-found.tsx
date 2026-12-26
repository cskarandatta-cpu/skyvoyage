import Link from 'next/link'
import { PlaneLanding } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-sky-50">
            <PlaneLanding className="h-9 w-9 text-sky-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-navy-950">We couldn’t find that page</h1>
          <p className="mt-2 text-navy-500">The flight or page you’re looking for may have departed.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-800">
            Back to home
          </Link>
        </div>
      </main>
    </>
  )
}
