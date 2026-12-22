import { getPayloadClient, recordView } from '@/lib/data'

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch/i

/* Kunjungan yang sama (IP + artikel) dalam 6 jam dihitung sekali. Disimpan di memori proses saja, tidak ke database. */
const DEDUPE_MS = 6 * 60 * 60 * 1000
const seen = new Map<string, number>()
const slugIds = new Map<string, { id: number | null; at: number }>()

async function articleId(slug: string) {
  const cached = slugIds.get(slug)
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.id
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'articles',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }] },
    limit: 1,
    depth: 0,
    select: { slug: true },
  })
  const id = res.docs[0]?.id ?? null
  slugIds.set(slug, { id, at: Date.now() })
  return id
}

/** Penghitung kunjungan artikel, dipanggil navigator.sendBeacon dari halaman artikel. Selalu menjawab 204. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 })
  if (BOT.test(req.headers.get('user-agent') ?? '')) return done

  const body = (await req.json().catch(() => null)) as { slug?: unknown } | null
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 200) : ''
  if (!/^[a-z0-9-]+$/.test(slug)) return done

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'lokal'
  const key = `${ip}|${slug}`
  const now = Date.now()
  if ((seen.get(key) ?? 0) > now - DEDUPE_MS) return done
  if (seen.size > 20000) for (const [k, t] of seen) if (t < now - DEDUPE_MS) seen.delete(k)

  try {
    const id = await articleId(slug)
    if (id) {
      await recordView(id)
      seen.set(key, now)
    }
  } catch (err) {
    console.error('[kunjungan]', err)
  }
  return done
}
