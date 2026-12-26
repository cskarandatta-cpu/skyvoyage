import { readdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is missing. Set the MySQL Workbench connection in .env.local.')
  process.exit(1)
}

const url = new URL(connectionString)
if (url.protocol !== 'mysql:') {
  console.error('DATABASE_URL must use the mysql:// protocol.')
  process.exit(1)
}

const connection = await mysql.createConnection({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.replace(/^\//, '')),
  charset: 'utf8mb4',
  multipleStatements: false,
})
const root = resolve(dirname(fileURLToPath(import.meta.url)), 'migrations')
const migrationNames = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

try {
  await connection.query(`CREATE TABLE IF NOT EXISTS skyvoyage_migrations (
    name VARCHAR(190) NOT NULL PRIMARY KEY,
    applied_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)

  for (const name of migrationNames) {
    const [rows] = await connection.execute('SELECT name FROM skyvoyage_migrations WHERE name = ?', [name])
    if (rows.length) {
      console.log(`Already applied: ${name}`)
      continue
    }

    const source = await readFile(resolve(root, name, 'migration.sql'), 'utf8')
    const statements = source.split(';').map((statement) => statement.trim()).filter(Boolean)
    for (const statement of statements) await connection.query(statement)
    await connection.execute('INSERT INTO skyvoyage_migrations (name) VALUES (?)', [name])
    console.log(`Applied: ${name}`)
  }
} catch (error) {
  console.error(`Migration failed: ${error instanceof Error ? error.message || error.name : String(error)}`)
  process.exitCode = 1
} finally {
  await connection.end()
}
