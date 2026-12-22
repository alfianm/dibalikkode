import { getPayloadClient } from '@/lib/data'

/* Satu jawaban per IP per artikel per hari, disaring di memori proses (IP tidak disimpan). */
const DAY = 24 * 60 * 60 * 1000
const seen = new Map<string, number>()

/** Menyimpan jawaban "Apakah artikel ini membantu?". */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { slug?: unknown; helpful?: unknown; reason?: unknown } | null
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 200) : ''
  if (!/^[a-z0-9-]+$/.test(slug) || typeof body?.helpful !== 'boolean') return Response.json({ ok: false }, { status: 400 })
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 500) : ''

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'lokal'
  const key = `${ip}|${slug}`
  const now = Date.now()
  if ((seen.get(key) ?? 0) > now - DAY) return Response.json({ ok: true, duplicate: true }, { status: 429 })
  if (seen.size > 20000) for (const [k, t] of seen) if (t < now - DAY) seen.delete(k)

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'articles',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }] },
    limit: 1,
    depth: 0,
    select: { slug: true },
  })
  const article = res.docs[0]
  if (!article) return Response.json({ ok: false }, { status: 404 })

  await payload.create({
    collection: 'article-feedback',
    data: { article: article.id, helpful: body.helpful, reason: body.helpful ? undefined : reason || undefined },
    overrideAccess: true,
  })
  seen.set(key, now)
  return Response.json({ ok: true })
}
