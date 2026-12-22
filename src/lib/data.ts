import 'server-only'

import configPromise from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { jakartaDay } from '@/lib/site'
import type { Article, Category, Page, Series, SiteSetting, Snippet, Tag, Term, User } from '@/payload-types'

export const getPayloadClient = cache(() => getPayload({ config: configPromise }))

export const PAGE_SIZE = 12

/**
 * Saat `next build` berjalan tanpa database (misalnya build Docker terpisah),
 * halaman tetap dibangun dengan data kosong lalu diisi lewat ISR.
 */
const safe = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn()
  } catch (err) {
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.warn('[data] database tidak tersedia saat build, memakai data kosong:', (err as Error).message)
      return fallback
    }
    throw err
  }
}

/** Artikel publik = berstatus terbit dan tanggal terbitnya sudah lewat (mendukung penjadwalan). */
const livePublished = (): Where => ({
  and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }],
})

const listSelect = {
  title: true,
  slug: true,
  description: true,
  summary: true,
  cover: true,
  category: true,
  authors: true,
  publishedAt: true,
  updatedAt: true,
  readingTime: true,
  featured: true,
  series: true,
  seriesOrder: true,
  level: true,
} as const

export type ArticleCard = Pick<
  Article,
    | 'id'
  | 'title'
  | 'slug'
  | 'description'
  | 'summary'
  | 'cover'
  | 'category'
  | 'authors'
  | 'publishedAt'
  | 'updatedAt'
  | 'readingTime'
  | 'featured'
  | 'series'
  | 'seriesOrder'
  | 'level'
>

const emptyList = { docs: [] as ArticleCard[], totalDocs: 0, totalPages: 0, page: 1 }

export const getArticles = cache(async (opts: { page?: number; limit?: number; where?: Where } = {}) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: opts.where ? { and: [livePublished(), opts.where] } : livePublished(),
      sort: '-publishedAt',
      limit: opts.limit ?? PAGE_SIZE,
      page: opts.page ?? 1,
      depth: 1,
      select: listSelect,
    })
    return {
      docs: res.docs as ArticleCard[],
      totalDocs: res.totalDocs,
      totalPages: res.totalPages,
      page: res.page ?? 1,
    }
  }, emptyList),
)

export const getFeatured = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: { and: [livePublished(), { featured: { equals: true } }] },
      sort: '-publishedAt',
      limit: 1,
      depth: 1,
      select: listSelect,
    })
    return (res.docs[0] as ArticleCard | undefined) ?? null
  }, null),
)

export const getArticleBySlug = cache(async (slug: string, draft = false) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: draft ? { slug: { equals: slug } } : { and: [livePublished(), { slug: { equals: slug } }] },
      draft,
      // Filter terbit sudah ada di where; override agar relasi penulis tetap terisi untuk publik.
      overrideAccess: true,
      limit: 1,
      depth: 2,
    })
    return (res.docs[0] as Article | undefined) ?? null
  }, null),
)

export const getRelated = cache(async (article: Article, limit = 3) => {
  const categoryId = typeof article.category === 'object' ? article.category?.id : article.category
  const { docs } = await getArticles({
    limit,
    where: { and: [{ id: { not_equals: article.id } }, { category: { equals: categoryId } }] },
  })
  return docs
})

export const getAllArticleSlugs = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: livePublished(),
      limit: 1000,
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true, publishedAt: true, seo: true },
    })
    return res.docs as Pick<Article, 'slug' | 'updatedAt' | 'publishedAt' | 'seo'>[]
  }, []),
)

/** Artikel lengkap untuk llms-full.txt, RSS, dan versi Markdown. */
export const getArticlesFull = cache(async (limit = 50) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: livePublished(),
      sort: '-publishedAt',
      limit,
      depth: 1,
    })
    return res.docs as Article[]
  }, []),
)

export const getCategories = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'categories', sort: 'order', limit: 100, depth: 0 })
    return res.docs as Category[]
  }, []),
)

export const getCategoryBySlug = cache(async (slug: string) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    return (res.docs[0] as Category | undefined) ?? null
  }, null),
)

export const getTagBySlug = cache(async (slug: string) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'tags', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    return (res.docs[0] as Tag | undefined) ?? null
  }, null),
)

export const getTags = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'tags', limit: 500, depth: 0, pagination: false })
    return res.docs as Tag[]
  }, []),
)

export type PublicAuthor = Pick<User, 'id' | 'name' | 'slug' | 'jobTitle' | 'bio' | 'avatar' | 'expertise' | 'links'>

const authorSelect = { name: true, slug: true, jobTitle: true, bio: true, avatar: true, expertise: true, links: true } as const


export const getAuthorBySlug = cache(async (slug: string) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'users',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
      select: authorSelect,
      overrideAccess: true,
    })
    return (res.docs[0] as PublicAuthor | undefined) ?? null
  }, null),
)

export const getAuthors = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'users', limit: 100, depth: 1, select: authorSelect, overrideAccess: true })
    return res.docs as PublicAuthor[]
  }, []),
)

export const getPageBySlug = cache(async (slug: string, draft = false) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'pages',
      where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
      draft,
      // Filter terbit sudah ada di where; override agar relasi penulis tetap terisi untuk publik.
      overrideAccess: true,
      limit: 1,
      depth: 2,
    })
    return (res.docs[0] as Page | undefined) ?? null
  }, null),
)

export const getPages = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      limit: 100,
      depth: 0,
      select: { title: true, slug: true, updatedAt: true, description: true },
    })
    return res.docs as Pick<Page, 'id' | 'title' | 'slug' | 'updatedAt' | 'description'>[]
  }, []),
)

const defaultSettings = {
  siteName: 'DibalikKode',
  tagline: 'Cerita, Proses, dan Teknologi.',
  description: 'Eksplorasi AI, programming, software, dan cerita di balik teknologi yang kita gunakan setiap hari.',
  heroHeadline: 'Memahami teknologi, lebih dari sekadar menggunakannya.',
  allowAiCrawlers: true,
  social: [],
  llmsIntro: null,
} as unknown as SiteSetting

export const getSettings = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    return { ...defaultSettings, ...Object.fromEntries(Object.entries(s).filter(([, v]) => v != null && v !== '')) } as SiteSetting
  }, defaultSettings),
)

/** SQL mentah lewat adapter Postgres Payload (untuk agregat dan upsert yang tidak ada di Local API). */
const rawQuery = async <T>(query: ReturnType<typeof sql>) => {
  const payload = await getPayloadClient()
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: T[] }> } }).drizzle
  return (await db.execute(query)).rows
}

/** Tambah satu kunjungan hari ini (upsert atomik, aman untuk permintaan bersamaan). */
export const recordView = async (articleId: number) => {
  await rawQuery(sql`
    INSERT INTO article_views (article_id, day, views) VALUES (${articleId}, ${jakartaDay()}, 1)
    ON CONFLICT (article_id, day) DO UPDATE SET views = article_views.views + 1`)
}

/** Total kunjungan semua waktu untuk sekumpulan artikel. Kunci berupa "1,2,3" agar bisa di-cache per render. */
const viewTotals = cache(async (key: string) =>
  safe(async () => {
    const ids = key.split(',').map(Number).filter(Boolean)
    if (!ids.length) return new Map<number, number>()
    const rows = await rawQuery<{ article_id: number; total: string }>(sql`
      SELECT article_id, SUM(views) AS total FROM article_views
      WHERE article_id IN (${sql.join(ids.map((id) => sql`${id}`), sql`, `)})
      GROUP BY article_id`)
    return new Map(rows.map((r) => [Number(r.article_id), Number(r.total)]))
  }, new Map<number, number>()),
)

export const getViewTotals = (ids: number[]) => viewTotals([...new Set(ids)].sort((a, b) => a - b).join(','))

/** Artikel terbit yang paling banyak dibaca dalam N hari terakhir, urut terbanyak. */
const getTrending = cache(async (days: number, limit: number) =>
  safe(async () => {
    const since = jakartaDay(new Date(Date.now() - days * 864e5))
    const rows = await rawQuery<{ article_id: number }>(sql`
      SELECT article_id FROM article_views
      WHERE day >= ${since} AND article_id IS NOT NULL
      GROUP BY article_id ORDER BY SUM(views) DESC LIMIT ${limit * 3}`)
    const ids = rows.map((r) => Number(r.article_id))
    if (!ids.length) return []
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: { and: [livePublished(), { id: { in: ids } }] },
      limit: ids.length,
      depth: 1,
      select: listSelect,
    })
    const byId = new Map(res.docs.map((d) => [d.id, d as ArticleCard]))
    return ids.map((id) => byId.get(id)).filter((d): d is ArticleCard => Boolean(d)).slice(0, limit)
  }, [] as ArticleCard[]),
)

/**
 * "Artikel Populer": mode otomatis = paling banyak dibaca 30 hari terakhir; selama belum ada data kunjungan
 * (atau mode manual) memakai pilihan redaksi di Pengaturan Situs → Beranda.
 */
export const getPopular = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    if (s.popularMode !== 'manual') {
      const trending = await getTrending(30, 5)
      if (trending.length >= 3) return trending
    }
    const ids = (s.popular ?? []).map((x) => (typeof x === 'object' ? x.id : x))
    if (!ids.length) return []
    const res = await payload.find({
      collection: 'articles',
      where: { and: [livePublished(), { id: { in: ids } }] },
      limit: ids.length,
      depth: 1,
      select: listSelect,
    })
    const byId = new Map(res.docs.map((d) => [d.id, d as ArticleCard]))
    return ids.map((id) => byId.get(id)).filter((d): d is ArticleCard => Boolean(d))
  }, [] as ArticleCard[]),
)

export type GiscusConfig = { repo: string; repoId: string; category: string; categoryId: string }

/** Konfigurasi Giscus dari Pengaturan Situs; null bila belum lengkap (komentar disembunyikan). */
export const getGiscus = cache(async (): Promise<GiscusConfig | null> => {
  const s = await getSettings()
  const c = { repo: s.giscusRepo, repoId: s.giscusRepoId, category: s.giscusCategory, categoryId: s.giscusCategoryId }
  return c.repo && c.repoId && c.category && c.categoryId ? (c as GiscusConfig) : null
})

/**
 * Jumlah komentar + balasan dari API publik Giscus, di-cache 10 menit.
 * Null bila komentar belum dikonfigurasi atau Giscus tidak terjangkau; 0 bila belum ada diskusi.
 */
export const getCommentCount = cache(async (slug: string): Promise<number | null> => {
  const g = await getGiscus()
  if (!g || process.env.NEXT_PHASE === 'phase-production-build') return null
  const qs = new URLSearchParams({ repo: g.repo, term: slug, category: g.category, number: '0', strict: 'true', last: '1' })
  try {
    const res = await fetch(`https://giscus.app/api/discussions?${qs}`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(2500),
    })
    if (res.status === 404) return 0
    if (!res.ok) return null
    const data = (await res.json()) as { discussion?: { totalCommentCount?: number; totalReplyCount?: number } }
    return (data.discussion?.totalCommentCount ?? 0) + (data.discussion?.totalReplyCount ?? 0)
  } catch {
    return null
  }
})

export const getCommentCounts = async (slugs: string[]) =>
  new Map(await Promise.all(slugs.map(async (slug) => [slug, await getCommentCount(slug)] as const)))

// ---------- Seri belajar ----------

export type SeriesWithParts = Series & { parts: ArticleCard[]; minutes: number }

/** Bagian-bagian seri yang sudah terbit, urut "Bagian ke-" lalu tanggal terbit. */
export const getSeriesParts = cache(async (seriesId: number) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: { and: [livePublished(), { series: { equals: seriesId } }] },
      sort: ['seriesOrder', 'publishedAt'],
      limit: 100,
      depth: 1,
      select: listSelect,
    })
    return res.docs as ArticleCard[]
  }, [] as ArticleCard[]),
)

const withParts = async (s: Series): Promise<SeriesWithParts> => {
  const parts = await getSeriesParts(s.id)
  return { ...s, parts, minutes: parts.reduce((n, a) => n + (a.readingTime ?? 1), 0) }
}

/** Semua seri yang punya minimal satu bagian terbit. */
export const getSeriesList = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'series', sort: 'order', limit: 100, depth: 0 })
    return (await Promise.all((res.docs as Series[]).map(withParts))).filter((s) => s.parts.length > 0)
  }, [] as SeriesWithParts[]),
)

export const getSeriesBySlug = cache(async (slug: string) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'series', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    const s = res.docs[0] as Series | undefined
    return s ? withParts(s) : null
  }, null),
)

export const getSeriesById = cache(async (id: number) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const s = (await payload.findByID({ collection: 'series', id, depth: 0, disableErrors: true })) as Series | null
    return s ? withParts(s) : null
  }, null),
)

// ---------- Glosarium ----------

export type GlossaryTerm = Pick<Term, 'id' | 'term' | 'slug' | 'aliases' | 'short'>

/** Semua istilah untuk penanda otomatis di artikel dan halaman /istilah. */
export const getTerms = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'terms',
      sort: 'term',
      limit: 1000,
      pagination: false,
      depth: 0,
      select: { term: true, slug: true, aliases: true, short: true },
    })
    return res.docs as GlossaryTerm[]
  }, [] as GlossaryTerm[]),
)

export const getTermBySlug = cache(async (slug: string) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'terms', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    const term = res.docs[0] as Term | undefined
    if (!term) return null
    const ids = (term.related ?? []).map((r) => (typeof r === 'object' ? r.id : r))
    const related = ids.length
      ? ((await payload.find({ collection: 'articles', where: { and: [livePublished(), { id: { in: ids } }] }, limit: ids.length, depth: 1, select: listSelect }))
          .docs as ArticleCard[])
      : []
    return { ...term, relatedArticles: related }
  }, null),
)

export const LEVELS = [
  { value: 'pemula', label: 'Pemula' },
  { value: 'menengah', label: 'Menengah' },
  { value: 'lanjut', label: 'Lanjut' },
] as const
export type Level = (typeof LEVELS)[number]['value']
export const levelLabel = (v?: string | null) => LEVELS.find((l) => l.value === v)?.label ?? null

// ---------- Snippet & penulis ----------

/** Snippet hari ini: bergiliran per hari kalender (WIB) sesuai urutan dibuat. */
export const getSnippetOfTheDay = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'snippets', sort: 'createdAt', limit: 365, depth: 1 })
    if (!res.docs.length) return null
    const dayNumber = Math.floor(new Date(`${jakartaDay()}T00:00:00Z`).getTime() / 864e5)
    return res.docs[dayNumber % res.docs.length] as Snippet
  }, null),
)

/** Penulis yang sudah punya artikel terbit, beserta jumlahnya. */
export const getActiveAuthors = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const authors = await getAuthors()
    const counts = await Promise.all(
      authors.map((a) => payload.count({ collection: 'articles', where: { and: [livePublished(), { authors: { contains: a.id } }] } })),
    )
    return authors.map((a, i) => ({ ...a, count: counts[i].totalDocs })).filter((a) => a.count > 0)
  }, [] as (PublicAuthor & { count: number })[]),
)

export const searchArticles = async (q: string, page = 1) => {
  const payload = await getPayloadClient()
  const term = q.trim().slice(0, 100)
  if (!term) return emptyList
  const res = await payload.find({
    collection: 'articles',
    where: {
      and: [
        livePublished(),
        { or: [{ title: { like: term } }, { description: { like: term } }, { summary: { like: term } }] },
      ],
    },
    sort: '-publishedAt',
    limit: PAGE_SIZE,
    page,
    depth: 1,
    select: listSelect,
  })
  return { docs: res.docs as ArticleCard[], totalDocs: res.totalDocs, totalPages: res.totalPages, page: res.page ?? 1 }
}

export const getCategoryCounts = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const categories = await getCategories()
    const counts = await Promise.all(
      categories.map((c) =>
        payload.count({ collection: 'articles', where: { and: [livePublished(), { category: { equals: c.id } }] } }),
      ),
    )
    return categories.map((c, i) => ({ ...c, count: counts[i].totalDocs }))
  }, [] as (Category & { count: number })[]),
)
