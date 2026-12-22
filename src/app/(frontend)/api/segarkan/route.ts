import { revalidatePath } from 'next/cache'

/**
 * Menyegarkan seluruh cache halaman publik. Dipanggil skrip start Docker setelah server menyala,
 * karena halaman yang dibangun saat `docker build` belum bisa membaca database.
 */
export async function POST(req: Request) {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret || req.headers.get('x-segarkan') !== secret) {
    return Response.json({ ok: false }, { status: 401 })
  }
  revalidatePath('/', 'layout')
  return Response.json({ ok: true })
}
