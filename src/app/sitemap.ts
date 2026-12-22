import type { MetadataRoute } from 'next'

import { getAllArticleSlugs, getAuthors, getCategories, getPages, getSeriesList, getTerms, LEVELS } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, pages, authors, series, terms] = await Promise.all([
    getAllArticleSlugs(),
    getCategories(),
    getPages(),
    getAuthors(),
    getSeriesList(),
    getTerms(),
  ])
  const latest = articles[0]?.updatedAt

  return [
    { url: absoluteUrl('/'), lastModified: latest, changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/artikel'), lastModified: latest, changeFrequency: 'daily', priority: 0.8 },
    { url: absoluteUrl('/kategori'), changeFrequency: 'weekly', priority: 0.5 },
    ...(series.length ? [{ url: absoluteUrl('/seri'), changeFrequency: 'weekly' as const, priority: 0.5 }] : []),
    ...series.map((s) => ({ url: absoluteUrl(`/seri/${s.slug}`), changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...(terms.length ? [{ url: absoluteUrl('/istilah'), changeFrequency: 'weekly' as const, priority: 0.5 }] : []),
    ...terms.map((t) => ({ url: absoluteUrl(`/istilah/${t.slug}`), changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...LEVELS.map((l) => ({ url: absoluteUrl(`/artikel/level/${l.value}`), changeFrequency: 'weekly' as const, priority: 0.4 })),
    ...articles
      .filter((a) => !a.seo?.noindex && !a.seo?.canonicalUrl)
      .map((a) => ({ url: absoluteUrl(`/artikel/${a.slug}`), lastModified: a.updatedAt, priority: 0.9 })),
    ...categories.map((c) => ({ url: absoluteUrl(`/kategori/${c.slug}`), changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...pages.map((p) => ({ url: absoluteUrl(`/${p.slug}`), lastModified: p.updatedAt, priority: 0.5 })),
    ...authors.filter((a) => a.slug).map((a) => ({ url: absoluteUrl(`/penulis/${a.slug}`), priority: 0.4 })),
  ]
}
