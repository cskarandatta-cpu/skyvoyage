export function DatabaseSetupNotice() {
  return <section className="mt-7 rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950"><h2 className="font-bold">MySQL connection required</h2><p className="mt-2">Set <code className="rounded bg-white/70 px-1.5 py-0.5">DATABASE_URL</code> in <code className="rounded bg-white/70 px-1.5 py-0.5">.env.local</code> using your MySQL server host, port, schema, username, and password from MySQL Workbench. Then run <code className="rounded bg-white/70 px-1.5 py-0.5">npm run db:migrate</code>.</p></section>
}
