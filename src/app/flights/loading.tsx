import { SiteHeader } from '@/components/site-header'

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main className="pt-16">
        <div className="h-48 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700" />
        <div className="mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="skeleton h-36 rounded-[28px]" />
          <div className="mt-10 grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="skeleton hidden h-[520px] rounded-3xl lg:block" />
            <div className="space-y-4">
              <div className="skeleton h-16 rounded-3xl" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-44 rounded-3xl" />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
