import configPromise from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Pratinjau draf hanya untuk pengguna yang sedang login di Ruang Redaksi (cookie Payload). */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const slug = searchParams.get('slug') ?? ''
  const collection = searchParams.get('koleksi') === 'pages' ? 'pages' : 'articles'

  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Masuk ke Ruang Redaksi dulu untuk melihat pratinjau.', { status: 401 })
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response('Slug tidak valid.', { status: 400 })

  ;(await draftMode()).enable()
  redirect(collection === 'pages' ? `/${slug}` : `/artikel/${slug}`)
}
