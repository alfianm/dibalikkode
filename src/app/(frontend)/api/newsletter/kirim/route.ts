import { getPayloadClient } from '@/lib/data'
import { emailConfigured, sendNewsletter } from '@/lib/newsletter'

/** Kirim edisi newsletter dari Ruang Redaksi (editor/admin). `test: true` = kirim satu email uji ke pengirim. */
export async function POST(req: Request) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: req.headers })
  const role = (user as { role?: string } | null)?.role
  if (!user || (role !== 'admin' && role !== 'editor')) return Response.json({ message: 'Hanya editor atau admin.' }, { status: 403 })
  if (!emailConfigured()) return Response.json({ message: 'SMTP belum diatur di server (.env).' }, { status: 503 })

  const body = (await req.json().catch(() => null)) as { subject?: string; intro?: string; articleIds?: number[]; test?: boolean } | null
  const subject = body?.subject?.trim().slice(0, 150)
  const articleIds = (body?.articleIds ?? []).map(Number).filter(Boolean).slice(0, 20)
  if (!subject) return Response.json({ message: 'Subjek wajib diisi.' }, { status: 400 })

  try {
    const result = await sendNewsletter(payload, {
      subject,
      intro: body?.intro?.trim().slice(0, 2000),
      articleIds,
      testTo: body?.test ? (user as { email: string }).email : undefined,
    })
    return Response.json(result)
  } catch (err) {
    return Response.json({ message: (err as Error).message }, { status: 400 })
  }
}
