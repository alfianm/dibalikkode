import { getArticleBySlug } from '@/lib/data'
import { articleToMarkdown } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

/** Kosong = tidak dibangun saat build, tapi hasil render pertama disimpan (ISR). */
export const generateStaticParams = async () => []

/** Dilayani di /artikel/<slug>.md lewat rewrite di next.config.ts. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticleBySlug(slug)
  if (!article || article.seo?.noindex) return new Response('Artikel tidak ditemukan.', { status: 404 })
  return new Response(articleToMarkdown(article), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${absoluteUrl(`/artikel/${slug}`)}>; rel="canonical"`,
      'X-Robots-Tag': 'noindex',
    },
  })
}
