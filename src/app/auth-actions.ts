'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@db/index'
import { accountDeletionRequests, accountPreferences, bookings, cancellationRequests, notificationPreferences, sessions, users } from '@db/schema'
import { createSession, destroySession, EMAIL_RE, getCurrentUser, hashPassword, passwordProblems, safeNext, verifyPassword } from '@/lib/auth'

export type ActionState = { error?: string; success?: string }
const value = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const checkbox = (form: FormData, key: string) => form.get(key) === 'on'
function actionFailure(error: unknown, context: string, fallback: string): ActionState {
  console.error(context, error)
  if (process.env.NODE_ENV === 'development') {
    let root: unknown = error
    for (let depth = 0; depth < 4; depth++) {
      if (root instanceof AggregateError) {
        root = root.errors[0] ?? root
        continue
      }
      if (root && typeof root === 'object' && 'cause' in root && root.cause) {
        root = root.cause
        continue
      }
      break
    }
    const detail = root instanceof Error ? root.message || root.name
      : root && typeof root === 'object' && 'message' in root ? String(root.message)
      : String(root)
    const code = root && typeof root === 'object' && 'code' in root ? String(root.code) : ''
    return { error: `${fallback} (${[code, detail].filter(Boolean).join(': ').slice(0, 240)})` }
  }
  return { error: fallback }
}

export async function registerAction(_: ActionState, form: FormData): Promise<ActionState> {
  const fullName = value(form, 'fullName'), email = value(form, 'email').toLowerCase(), phone = value(form, 'phone')
  const password = value(form, 'password'), confirm = value(form, 'confirmPassword')
  if (fullName.length < 2 || fullName.length > 100 || !EMAIL_RE.test(email) || phone.length < 7 || phone.length > 20) return { error: 'Enter a valid name, email, and phone number.' }
  const issues = passwordProblems(password)
  if (issues.length || password.length > 72) return { error: `Password needs ${issues.join(', ')}${issues.length ? '.' : '72 characters or fewer.'}` }
  if (password !== confirm) return { error: 'The passwords do not match.' }
  try {
    const userId = await db.transaction(async (tx) => {
      const [existing] = await tx.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
      if (existing) return null
      const [user] = await tx.insert(users).values({ fullName, email, phone, passwordHash: await hashPassword(password), isActive: true }).$returningId()
      await tx.insert(accountPreferences).values({ userId: user.id })
      await tx.insert(notificationPreferences).values({ userId: user.id })
      return user.id
    })
    if (!userId) return { error: 'An account with this email already exists.' }
    await createSession(userId)
  } catch (error) {
    return actionFailure(error, 'Registration failed', 'Account creation is unavailable right now. Check the MySQL connection and migrations.')
  }
  redirect('/profile')
}

export async function loginAction(_: ActionState, form: FormData): Promise<ActionState> {
  const email = value(form, 'email').toLowerCase(), password = value(form, 'password')
  if (!EMAIL_RE.test(email) || !password) return { error: 'Enter your email and password.' }
  try {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) return { error: 'Email or password is incorrect.' }
    await db.update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, user.id))
    await createSession(user.id)
  } catch (error) {
    return actionFailure(error, 'Login failed', 'Sign-in is unavailable right now. Check the MySQL connection and migrations.')
  }
  redirect(safeNext(value(form, 'next'), '/trips'))
}

export async function logoutAction() {
  await destroySession()
  redirect('/')
}

export async function updateProfileAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Please sign in again.' }
  const fullName = value(form, 'fullName'), phone = value(form, 'phone'), dob = value(form, 'dateOfBirth')
  const gender = value(form, 'gender'), address = value(form, 'address'), country = value(form, 'country')
  const avatar = form.get('avatar')
  if (fullName.length < 2 || fullName.length > 100 || !/^\+?[0-9 ()-]{7,20}$/.test(phone)) return { error: 'Enter a valid name and phone number.' }
  if (dob && (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(Date.parse(`${dob}T00:00:00Z`)) || dob > new Date().toISOString().slice(0, 10))) return { error: 'Enter a valid date of birth.' }
  if (!['', 'FEMALE', 'MALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY'].includes(gender) || address.length > 300 || country.length > 80) return { error: 'Review the profile fields and try again.' }
  let avatarUrl: string | undefined
  if (avatar instanceof File && avatar.size) {
    if (avatar.size > 2 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(avatar.type)) return { error: 'Choose a PNG, JPEG, or WebP image up to 2 MB.' }
    avatarUrl = `data:${avatar.type};base64,${Buffer.from(await avatar.arrayBuffer()).toString('base64')}`
  }
  await db.update(users).set({ fullName, phone, dateOfBirth: dob || null, gender: gender || null, address: address || null, country: country || null, ...(avatarUrl ? { avatarUrl } : {}), updatedAt: new Date() }).where(eq(users.id, user.id))
  revalidatePath('/profile')
  return { success: 'Profile saved.' }
}

export async function updateSettingsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Please sign in again.' }
  const cabin = value(form, 'cabin'), currency = value(form, 'currency'), language = value(form, 'language'), airport = value(form, 'preferredAirport'), meal = value(form, 'meal'), special = value(form, 'specialPreferences')
  if (!['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'].includes(cabin) || !/^[A-Z]{3}$/.test(currency) || !/^[a-z]{2}(-[A-Z]{2})?$/.test(language) || !['STANDARD', 'VEGETARIAN', 'VEGAN', 'GLUTEN_FREE', 'HALAL', 'KOSHER'].includes(meal) || airport.length > 3 || special.length > 500) return { error: 'Review your travel preference values.' }
  await db.insert(accountPreferences).values({ userId: user.id, cabin, currency, language, preferredAirport: airport || null, meal, specialPreferences: special || null, privacyProfileVisible: checkbox(form, 'privacyProfileVisible'), updatedAt: new Date() }).onDuplicateKeyUpdate({ set: { cabin, currency, language, preferredAirport: airport || null, meal, specialPreferences: special || null, privacyProfileVisible: checkbox(form, 'privacyProfileVisible'), updatedAt: new Date() } })
  await db.insert(notificationPreferences).values({ userId: user.id, booking: checkbox(form, 'notifyBooking'), payment: checkbox(form, 'notifyPayment'), flightUpdates: checkbox(form, 'notifyFlightUpdates'), cancellation: checkbox(form, 'notifyCancellation'), promotions: checkbox(form, 'notifyPromotions'), updatedAt: new Date() }).onDuplicateKeyUpdate({ set: { booking: checkbox(form, 'notifyBooking'), payment: checkbox(form, 'notifyPayment'), flightUpdates: checkbox(form, 'notifyFlightUpdates'), cancellation: checkbox(form, 'notifyCancellation'), promotions: checkbox(form, 'notifyPromotions'), updatedAt: new Date() } })
  revalidatePath('/account')
  return { success: 'Account preferences saved.' }
}

export async function changePasswordAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Please sign in again.' }
  const currentPassword = value(form, 'currentPassword'), password = value(form, 'newPassword'), confirm = value(form, 'confirmPassword')
  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1)
  if (!row || !(await verifyPassword(currentPassword, row.hash))) return { error: 'Current password is incorrect.' }
  const issues = passwordProblems(password)
  if (issues.length || password.length > 72) return { error: `New password needs ${issues.join(', ')}${issues.length ? '.' : '72 characters or fewer.'}` }
  if (password !== confirm) return { error: 'The new passwords do not match.' }
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(users.id, user.id))
    await tx.delete(sessions).where(eq(sessions.userId, user.id))
  })
  await destroySession()
  redirect('/login?changed=1')
}

export async function requestAccountDeletionAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Please sign in again.' }
  if (value(form, 'confirm') !== 'DELETE') return { error: 'Type DELETE to confirm the request.' }
  await db.insert(accountDeletionRequests).values({ userId: user.id }).catch((error) => {
    console.error('Deletion request failed', error)
    throw error
  })
  await destroySession()
  redirect('/?deletionRequested=1')
}

export async function requestBookingCancellationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Please sign in again.' }
  const id = Number(value(form, 'bookingId'))
  if (!Number.isSafeInteger(id) || id < 1) return { error: 'Booking not found.' }
  const [booking] = await db.select({ id: bookings.id, status: bookings.status, paymentStatus: bookings.paymentStatus }).from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, user.id))).limit(1)
  if (!booking) return { error: 'Booking not found.' }
  if (booking.status !== 'PENDING_PAYMENT' || booking.paymentStatus === 'PAID') return { error: 'Cancellation through this demo is only available for unpaid pending bookings. Contact the booking provider for confirmed travel.' }
  try {
    await db.insert(cancellationRequests).values({ bookingId: id, userId: user.id })
  } catch (error) {
    console.error('Cancellation request failed', error)
    return { error: 'A cancellation request is already recorded or could not be saved.' }
  }
  revalidatePath('/trips')
  revalidatePath(`/trips/${id}`)
  return { success: 'Cancellation request recorded. No airline cancellation or refund was performed.' }
}
