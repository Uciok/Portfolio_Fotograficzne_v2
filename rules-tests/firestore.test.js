// Firestore rules tests. Run with: npm run test:rules (starts the emulator).
import { test, before, after, beforeEach } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  collection, query, where, serverTimestamp,
} from 'firebase/firestore'

let env

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rules',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  })
})
after(() => env.cleanup())

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'users/alice'), { displayName: 'Alice', phone: '', email: 'alice@x.pl', role: 'client' })
    await setDoc(doc(db, 'users/bob'), { displayName: 'Bob', phone: '', email: 'bob@x.pl' })
    await setDoc(doc(db, 'purchases/p1'), { userId: 'alice', productId: 1, status: 'completed' })
    await setDoc(doc(db, 'purchases/p2'), { userId: 'bob', productId: 1, status: 'completed' })
    await setDoc(doc(db, 'galleries/g1'), { clientId: 'alice', title: 'A' })
    await setDoc(doc(db, 'galleries/g2'), { clientId: 'bob', title: 'B' })
    await setDoc(doc(db, 'bookings/b1'), { userId: 'alice', date: '2026-12-22', time: '10:00', phone: '123' })
    await setDoc(doc(db, 'bookings/b2'), { userId: null, date: '2026-12-22', time: '11:00', phone: '456' })
    await setDoc(doc(db, 'bookingSlots/2026-12-22_1000'), { bookingId: 'b1' })
    await setDoc(doc(db, 'messages/m1'), { name: 'Jan', message: 'hello there' })
    await setDoc(doc(db, 'public/instagram'), { posts: [] })
  })
})

const alice = () => env.authenticatedContext('alice', { email: 'alice@x.pl' }).firestore()
const guest = () => env.unauthenticatedContext().firestore()

// ---- users ----
test('users: read own profile, not someone else’s', async () => {
  await assertSucceeds(getDoc(doc(alice(), 'users/alice')))
  await assertFails(getDoc(doc(alice(), 'users/bob')))
  await assertFails(getDoc(doc(guest(), 'users/alice')))
})

test('users: Profile.vue save works', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'users/alice'),
    { displayName: 'Alice K', phone: '+48 123 456 789', email: 'alice@x.pl', updatedAt: serverTimestamp() },
    { merge: true }))
})

test('users: first save of a new profile works', async () => {
  const db = env.authenticatedContext('carol', { email: 'carol@x.pl' }).firestore()
  await assertSucceeds(setDoc(doc(db, 'users/carol'),
    { displayName: 'Carol', phone: '', email: 'carol@x.pl', updatedAt: serverTimestamp() }, { merge: true }))
})

test('users: cannot write another profile, change role, fake email or delete', async () => {
  const ok = { displayName: 'X', phone: '', email: 'alice@x.pl', updatedAt: serverTimestamp() }
  await assertFails(setDoc(doc(alice(), 'users/bob'), ok, { merge: true }))
  await assertFails(updateDoc(doc(alice(), 'users/alice'), { ...ok, role: 'admin' }))
  await assertFails(updateDoc(doc(alice(), 'users/alice'), { ...ok, email: 'boss@x.pl' }))
  await assertFails(updateDoc(doc(alice(), 'users/alice'), { ...ok, displayName: 'x'.repeat(101) }))
  await assertFails(deleteDoc(doc(alice(), 'users/alice')))
})

// ---- purchases ----
test('purchases: owner query works, others’ and unfiltered reads fail', async () => {
  await assertSucceeds(getDocs(query(collection(alice(), 'purchases'), where('userId', '==', 'alice'))))
  await assertFails(getDocs(query(collection(alice(), 'purchases'), where('userId', '==', 'bob'))))
  await assertFails(getDocs(collection(alice(), 'purchases')))
  await assertFails(getDoc(doc(alice(), 'purchases/p2')))
})

test('purchases: browser cannot create or edit purchases', async () => {
  await assertFails(addDoc(collection(alice(), 'purchases'), { userId: 'alice', productId: 3, status: 'completed' }))
  await assertFails(updateDoc(doc(alice(), 'purchases/p1'), { status: 'completed', productId: 3 }))
})

// ---- galleries ----
test('galleries: own only, read-only', async () => {
  await assertSucceeds(getDoc(doc(alice(), 'galleries/g1')))
  await assertFails(getDoc(doc(alice(), 'galleries/g2')))
  await assertSucceeds(getDocs(query(collection(alice(), 'galleries'), where('clientId', '==', 'alice'))))
  await assertFails(updateDoc(doc(alice(), 'galleries/g1'), { title: 'x' }))
  await assertFails(addDoc(collection(alice(), 'galleries'), { clientId: 'alice' }))
})

// ---- bookings / slots ----
test('bookings: own only; the collection is not listable; no direct writes', async () => {
  await assertSucceeds(getDocs(query(collection(alice(), 'bookings'), where('userId', '==', 'alice'))))
  await assertFails(getDocs(collection(alice(), 'bookings')))
  await assertFails(getDocs(collection(guest(), 'bookings')))
  await assertFails(getDoc(doc(guest(), 'bookings/b2')))
  await assertFails(addDoc(collection(guest(), 'bookings'), { date: '2026-12-23', time: '10:00' }))
  await assertFails(updateDoc(doc(alice(), 'bookings/b1'), { status: 'confirmed' }))
})

test('bookingSlots: no browser access', async () => {
  await assertFails(getDoc(doc(guest(), 'bookingSlots/2026-12-22_1000')))
  await assertFails(deleteDoc(doc(alice(), 'bookingSlots/2026-12-22_1000')))
  await assertFails(setDoc(doc(guest(), 'bookingSlots/2026-12-23_1000'), { bookingId: 'x' }))
})

// ---- messages ----
const message = (o = {}) => ({
  name: 'Jan Kowalski', email: 'jan@x.pl', phone: null, subject: 'general',
  message: 'Dzień dobry, pytanie o sesję.', read: false, createdAt: serverTimestamp(), ...o,
})

test('messages: Contact.vue submission works for guests', async () => {
  await assertSucceeds(addDoc(collection(guest(), 'messages'), message()))
  await assertSucceeds(addDoc(collection(guest(), 'messages'), message({ phone: '+48 123 456 789' })))
})

test('messages: nobody reads, edits or deletes from the browser', async () => {
  await assertFails(getDoc(doc(guest(), 'messages/m1')))
  await assertFails(getDocs(collection(alice(), 'messages')))
  await assertFails(updateDoc(doc(alice(), 'messages/m1'), { read: true }))
  await assertFails(deleteDoc(doc(alice(), 'messages/m1')))
})

test('messages: rejects bad shape, sizes and extra fields', async () => {
  const bad = (o) => assertFails(addDoc(collection(guest(), 'messages'), message(o)))
  await bad({ email: 'nope' })
  await bad({ name: 'J' })
  await bad({ message: 'short' })
  await bad({ message: 'x'.repeat(5001) })
  await bad({ subject: 'spam' })
  await bad({ read: true })
  await bad({ createdAt: new Date('2020-01-01') })
  await bad({ admin: true })
  await bad({ phone: 123 })
})

// ---- public / everything else ----
test('public/instagram: readable by anyone, writable by nobody', async () => {
  await assertSucceeds(getDoc(doc(guest(), 'public/instagram')))
  await assertFails(setDoc(doc(alice(), 'public/instagram'), { posts: ['x'] }))
  await assertFails(getDoc(doc(guest(), 'public/other')))
})

test('unlisted collections are closed', async () => {
  await assertFails(getDoc(doc(alice(), 'secrets/x')))
  await assertFails(setDoc(doc(alice(), 'anything/x'), { a: 1 }))
})
