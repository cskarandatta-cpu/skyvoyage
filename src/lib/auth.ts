import { createHash, randomBytes } from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { and, eq, gt } from 'drizzle-orm'
import { db } from '@db/index'
import { sessions, users } from '@db/schema'

const COOKIE = 'sv_session'
const SESSION_DAYS = 14

export interface SessionUser {
  id: number
  fullName: string
  email: string
  phone: string
}

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex')

export const hashPassword = (password: string) => bcrypt.hash(password, 12)
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash)

export async function createSession(userId: number) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000)
  await db.insert(sessions).values({ userId, tokenHash: sha256(token), expiresAt })
  const jar = await cookies()
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt })
}

export async function destroySession() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  try {
    if (token) await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)))
  } finally {
    jar.delete(COOKIE)
  }
}

/** The signed-in user for this request, or null. Never exposes the password hash. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  try {
    const [row] = await db
      .select({ id: users.id, fullName: users.fullName, email: users.email, phone: users.phone, isActive: users.isActive })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())))
      .limit(1)
    if (!row || !row.isActive) return null
    const { isActive: _, ...user } = row
    return user
  } catch (err) {
    console.error('Session lookup failed', err)
    return null
  }
})

/** Redirects to login (returning to `next`) when nobody is signed in. */
export async function requireUser(next: string): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`)
  return user
}

/** Only allow same-site relative redirects. */
export function safeNext(next: unknown, fallback = '/trips') {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : fallback
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/

export function passwordProblems(pw: string) {
  const issues: string[] = []
  if (pw.length < 8) issues.push('at least 8 characters')
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) issues.push('upper and lower case letters')
  if (!/[0-9]/.test(pw)) issues.push('a number')
  return issues
}
