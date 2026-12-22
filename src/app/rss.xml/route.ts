import { getArticlesFull, getSettings } from '@/lib/data'
import { xmlEscape } from '@/lib/feeds'
import { absoluteUrl, SITE_URL } from '@/lib/site'
import type { Category, User } from '@/payload-types'

export const revalidate = 600

export async function GET() {
  const [s, articles] = await Promise.all([getSettings(), getArticlesFull(30)])
  const items = articles
    .map((a) => {
      const url = absoluteUrl(`/artikel/${a.slug}`)
      const cat = typeof a.category === 'object' ? (a.category as Category) : null
      const authors = (a.authors ?? []).filter((x): x is User => typeof x === 'object').map((x) => x.name)
      return `    <item>
      <title>${xmlEscape(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(a.publishedAt ?? a.createdAt).toUTCString()}</pubDate>
      ${authors.length ? `<dc:creator>${xmlEscape(authors.join(', '))}</dc:creator>` : ''}
      ${cat ? `<category>${xmlEscape(cat.name)}</category>` : ''}
      <description>${xmlEscape(a.summary || a.description || '')}</description>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xmlEscape(s.siteName)}</title>
    <link>${SITE_URL}</link>
    <description>${xmlEscape(s.description ?? '')}</description>
    <language>id</language>
    <atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
