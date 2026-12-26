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
})
const requiredTables = [
  'users', 'sessions', 'flight_offers', 'bookings', 'passengers',
  'seat_selections', 'payments', 'account_preferences',
  'notification_preferences', 'account_deletion_requests', 'cancellation_requests',
]
const requiredUserColumns = [
  'id', 'full_name', 'email', 'phone', 'date_of_birth', 'gender', 'address',
  'country', 'avatar_url', 'password_hash', 'is_active', 'last_login_at',
  'created_at', 'updated_at',
]

try {
  const [tableRows] = await connection.execute('SELECT TABLE_NAME FROM information_schema.tables WHERE TABLE_SCHEMA = DATABASE()')
  const tableNames = new Set(tableRows.map((row) => row.TABLE_NAME))
  const missingTables = requiredTables.filter((table) => !tableNames.has(table))
  const [columnRows] = await connection.execute('SELECT COLUMN_NAME, COLUMN_DEFAULT, IS_NULLABLE FROM information_schema.columns WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', ['users'])
  const columns = new Map(columnRows.map((row) => [row.COLUMN_NAME, row]))
  const missingColumns = requiredUserColumns.filter((column) => !columns.has(column))
  const activeDefault = String(columns.get('is_active')?.COLUMN_DEFAULT ?? '').toLowerCase()
  const activeDefaultOk = activeDefault === '1' || activeDefault === 'true'
  const activeNotNull = columns.get('is_active')?.IS_NULLABLE === 'NO'

  console.log(`Missing tables: ${missingTables.length ? missingTables.join(', ') : 'none'}`)
  console.log(`Missing users columns: ${missingColumns.length ? missingColumns.join(', ') : 'none'}`)
  console.log(`users.is_active default true: ${activeDefaultOk ? 'yes' : 'no'}; NOT NULL: ${activeNotNull ? 'yes' : 'no'}`)
  if (missingTables.length || missingColumns.length || !activeDefaultOk || !activeNotNull) process.exitCode = 1
} catch (error) {
  console.error(`Schema check failed: ${error instanceof Error ? error.message || error.name : String(error)}`)
  process.exitCode = 1
} finally {
  await connection.end()
}
