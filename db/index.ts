import { createPool } from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'
import * as schema from './schema'

type Database = ReturnType<typeof drizzle<typeof schema>>
let database: Database | undefined

function getDatabase(): Database {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL is not set. Set your MySQL Workbench server connection in .env.local.')
  if (!database) {
    const url = new URL(connectionString)
    if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL must use the mysql:// protocol.')
    const client = createPool({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.replace(/^\//, '')),
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
    })
    database = drizzle({ client, schema, mode: 'default' })
  }
  return database!
}

/**
 * Defer MySQL initialization until a query is made, so public demo pages still
 * load when a developer has not configured their Workbench-managed server yet.
 */
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const instance = getDatabase()
    const member = Reflect.get(instance, property, instance)
    return typeof member === 'function' ? member.bind(instance) : member
  },
})

export const databaseConfigured = Boolean(process.env.DATABASE_URL)
