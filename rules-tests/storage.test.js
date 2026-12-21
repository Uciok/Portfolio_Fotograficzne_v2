// Storage rules tests. Run with: npm run test:rules (starts the emulator).
import { test, before, after } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing'
import { ref, getBytes, uploadString, deleteObject } from 'firebase/storage'

let env

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rules',
    storage: { rules: readFileSync(new URL('../storage.rules', import.meta.url), 'utf8') },
  })
  await env.withSecurityRulesDisabled(async (ctx) => {
    const s = ctx.storage()
    await uploadString(ref(s, 'Automotive-Pro.zip'), 'zip')
    await uploadString(ref(s, 'instagram/1.webp'), 'img')
    await uploadString(ref(s, 'galleries/g1/a.jpg'), 'img')
    await uploadString(ref(s, 'secret.zip'), 'zip')
  })
})
after(() => env.cleanup())

const guest = () => env.unauthenticatedContext().storage()
const alice = () => env.authenticatedContext('alice').storage()

test('preset ZIPs are not downloadable without a signed link', async () => {
  await assertFails(getBytes(ref(guest(), 'Automotive-Pro.zip')))
  await assertFails(getBytes(ref(alice(), 'Automotive-Pro.zip')))
})

test('other files are not readable without a token', async () => {
  await assertFails(getBytes(ref(guest(), 'instagram/1.webp')))
  await assertFails(getBytes(ref(alice(), 'galleries/g1/a.jpg')))
  await assertFails(getBytes(ref(guest(), 'secret.zip')))
})

test('nobody uploads, overwrites or deletes from the browser', async () => {
  await assertFails(uploadString(ref(alice(), 'Automotive-Pro.zip'), 'evil'))
  await assertFails(uploadString(ref(alice(), 'galleries/g1/b.jpg'), 'img'))
  await assertFails(uploadString(ref(guest(), 'x.txt'), 'x'))
  await assertFails(deleteObject(ref(alice(), 'Automotive-Pro.zip')))
})
