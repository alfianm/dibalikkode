import { getArticleBySlug } from '@/lib/data'
import { renderOg } from '@/lib/og'
import type { Category } from '@/payload-types'

export const revalidate = 600

/** Kosong = tidak dibangun saat build, tapi hasil render pertama disimpan (ISR). */
export const generateStaticParams = async () => []

/** Gambar media sosial otomatis; dipakai bila editor tidak mengunggah gambar khusus di tab SEO & GEO. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = await getArticleBySlug(slug)
  if (!a) return new Response('Tidak ditemukan', { status: 404 })
  const cat = typeof a.category === 'object' ? (a.category as Category) : null
  return renderOg({
    title: a.title,
    kicker: cat ? `DibalikKode · ${cat.name}` : 'DibalikKode',
    footer: a.readingTime ? `${a.readingTime} menit baca` : undefined,
  })
}
