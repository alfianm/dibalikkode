import { getPayloadClient } from '@/lib/data'

type Status = 'baru' | 'sudah' | 'tidak-valid' | 'batas' | 'gagal'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/* Batas laju sederhana per IP di memori proses: cukup untuk satu server VPS. */
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, { count: number; reset: number }>()

function limited(ip: string) {
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k)
  const entry = hits.get(ip)
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > MAX_PER_WINDOW
}

/** Pendaftaran newsletter dari kolom samping beranda. Menjawab JSON untuk fetch, atau redirect untuk form biasa. */
export async function POST(req: Request) {
  const wantsJson = req.headers.get('accept')?.includes('application/json')
  const form = await req.formData().catch(() => null)
  const rawSource = String(form?.get('source') ?? '/')
  const source = /^\/(?!\/)[\w\-/]*$/.test(rawSource) ? rawSource : '/'

  const reply = (status: Status, code = 200) =>
    wantsJson
      ? Response.json({ status }, { status: code })
      : new Response(null, { status: 303, headers: { Location: `${source}?langganan=${status}#langganan` } })

  // Bot yang mengisi kolom jebakan diberi jawaban sukses agar tidak mencoba cara lain.
  if (String(form?.get('website') ?? '')) return reply('baru')

  const email = String(form?.get('email') ?? '').trim().toLowerCase()
  if (email.length > 254 || !EMAIL.test(email)) return reply('tidak-valid', 400)

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'lokal'
  if (limited(ip)) return reply('batas', 429)

  try {
    const payload = await getPayloadClient()
    const existing = await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
    const prev = existing.docs[0]
    if (prev?.status === 'berhenti') {
      // Pernah berhenti lalu mendaftar lagi: aktifkan kembali.
      await payload.update({ collection: 'subscribers', id: prev.id, data: { status: 'aktif', unsubscribedAt: null }, overrideAccess: true })
      return reply('baru')
    }
    if (prev) return reply('sudah')
    await payload.create({ collection: 'subscribers', data: { email, source }, overrideAccess: true })
    return reply('baru')
  } catch (err) {
    // Dua kiriman bersamaan untuk email yang sama: indeks unik menolak yang kedua.
    if (/unique|duplicate/i.test(String((err as Error)?.message))) return reply('sudah')
    console.error('[langganan]', err)
    return reply('gagal', 500)
  }
}
