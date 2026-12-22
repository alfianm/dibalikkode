import { getPayloadClient } from '@/lib/data'
import { defaultSubject, emailConfigured, lastIssue, newSince, sendNewsletter } from '@/lib/newsletter'

/**
 * Rangkuman mingguan otomatis, dipanggil cron di VPS dengan header x-segarkan: PAYLOAD_SECRET.
 * Hanya mengirim bila ada artikel baru sejak edisi terakhir.
 */
export async function POST(req: Request) {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret || req.headers.get('x-segarkan') !== secret) return Response.json({ ok: false }, { status: 401 })
  if (!emailConfigured()) return Response.json({ ok: false, message: 'SMTP belum diatur' }, { status: 503 })

  const payload = await getPayloadClient()
  const last = await lastIssue(payload)
  const since = last?.sentAt ?? new Date(Date.now() - 7 * 864e5).toISOString()
  const articles = await newSince(payload, since)
  if (!articles.length) return Response.json({ ok: true, skipped: 'Tidak ada artikel baru sejak edisi terakhir.' })

  const result = await sendNewsletter(payload, {
    subject: defaultSubject(true),
    intro: `${articles.length} artikel baru minggu ini.`,
    articleIds: articles.map((a) => a.id),
    automatic: true,
  })
  return Response.json({ ok: true, ...result })
}
