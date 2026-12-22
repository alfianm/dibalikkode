import { unsubscribe } from '@/lib/unsubscribe'

/** Berhenti berlangganan sekali klik (header List-Unsubscribe-Post dari Gmail/Apple Mail). */
export async function POST(req: Request) {
  const token = new URL(req.url).searchParams.get('token') ?? ''
  const ok = await unsubscribe(token)
  return new Response(null, { status: ok ? 200 : 404 })
}
