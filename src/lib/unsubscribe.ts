import 'server-only'

import { getPayloadClient } from '@/lib/data'

/** Hentikan langganan berdasarkan token di tautan email. Mengembalikan email (disamarkan) atau null bila token tidak dikenal. */
export async function unsubscribe(token: string) {
  if (!/^[\w-]{10,64}$/.test(token)) return null
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'subscribers', where: { token: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })
  const sub = res.docs[0]
  if (!sub) return null
  if (sub.status !== 'berhenti') {
    await payload.update({
      collection: 'subscribers',
      id: sub.id,
      data: { status: 'berhenti', unsubscribedAt: new Date().toISOString() },
      overrideAccess: true,
    })
  }
  const [name, domain] = sub.email.split('@')
  return `${name.slice(0, 2)}•••@${domain}`
}
