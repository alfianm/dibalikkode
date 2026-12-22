import 'server-only'

import { sql } from '@payloadcms/db-postgres'
import type { Payload, Where } from 'payload'

import { getCommentCount, getGiscus } from '@/lib/data'
import { jakartaDay } from '@/lib/site'
import type { Media } from '@/payload-types'

/* Data untuk dashboard & laporan Ruang Redaksi. Semua angka dihitung dari database; tidak ada angka contoh. */

export const RANGES = [7, 30, 90] as const
export type Range = (typeof RANGES)[number]
export const parseRange = (v: unknown): Range => (v === '30' ? 30 : v === '90' ? 90 : 7)

export type Point = { day: string; value: number }

const exec = async <T>(payload: Payload, query: ReturnType<typeof sql>) =>
  (await (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: T[] }> } }).drizzle.execute(query)).rows

/** Daftar tanggal (WIB) dari yang terlama ke hari ini; offset menggeser ke periode sebelumnya. */
export const dayList = (range: number, offset = 0) =>
  Array.from({ length: range }, (_, i) => jakartaDay(new Date(Date.now() - (range - 1 - i + offset) * 864e5)))

const live = (): Where => ({
  and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }],
})

const startOf = (day: string) => new Date(`${day}T00:00:00+07:00`).toISOString()

/** Kunjungan per hari dalam rentang, hari tanpa kunjungan bernilai 0. */
export async function dailyViews(payload: Payload, range: number, offset = 0): Promise<Point[]> {
  const days = dayList(range, offset)
  const rows = await exec<{ day: string; total: string }>(
    payload,
    sql`SELECT day, SUM(views) AS total FROM article_views WHERE day >= ${days[0]} AND day <= ${days[days.length - 1]} GROUP BY day`,
  )
  const map = new Map(rows.map((r) => [r.day, Number(r.total)]))
  return days.map((day) => ({ day, value: map.get(day) ?? 0 }))
}

const sum = (points: Point[]) => points.reduce((n, p) => n + p.value, 0)

/** Deret kumulatif: jumlah item yang sudah ada pada akhir tiap hari. */
const cumulative = (dates: string[], days: string[]) => {
  const sorted = dates.map((d) => jakartaDay(new Date(d))).sort()
  let i = 0
  return days.map((day) => {
    while (i < sorted.length && sorted[i] <= day) i++
    return { day, value: i }
  })
}

export const pctChange = (now: number, prev: number) => (prev > 0 ? Math.round(((now - prev) / prev) * 100) : null)

export async function getKpis(payload: Payload, range: Range) {
  const days = dayList(range)
  const since = startOf(days[0])

  const [articles, newArticles, views, prevViews, subs, giscus] = await Promise.all([
    payload.find({ collection: 'articles', where: live(), limit: 2000, pagination: false, depth: 0, select: { publishedAt: true, slug: true } }),
    payload.count({ collection: 'articles', where: { and: [live(), { publishedAt: { greater_than_equal: since } }] } }),
    dailyViews(payload, range),
    dailyViews(payload, range, range),
    payload.find({ collection: 'subscribers', limit: 10000, pagination: false, depth: 0, overrideAccess: true, select: { createdAt: true } }),
    getGiscus(),
  ])

  let comments: number | null = null
  if (giscus) {
    const counts = await Promise.all(articles.docs.slice(0, 60).map((a) => getCommentCount(a.slug ?? '')))
    comments = counts.some((c) => c != null) ? counts.reduce<number>((n, c) => n + (c ?? 0), 0) : null
  }

  const subDates = subs.docs.map((s) => s.createdAt)
  return {
    articles: {
      total: articles.totalDocs,
      added: newArticles.totalDocs,
      series: cumulative(articles.docs.map((a) => a.publishedAt ?? ''), days),
    },
    views: { total: sum(views), change: pctChange(sum(views), sum(prevViews)), series: views },
    comments: { total: comments, configured: Boolean(giscus), articles: Math.min(articles.totalDocs, 60) },
    subscribers: {
      total: subs.totalDocs,
      added: subDates.filter((d) => d >= since).length,
      series: cumulative(subDates, days),
    },
  }
}

export type ArticleStatus = 'terbit' | 'draf' | 'terjadwal' | 'diubah'

export const statusOf = (a: { _status?: string | null; publishedAt?: string | null }): ArticleStatus =>
  a._status !== 'published' ? 'draf' : a.publishedAt && a.publishedAt > new Date().toISOString() ? 'terjadwal' : 'terbit'

/** Artikel yang terakhir disentuh (termasuk draf), dengan jumlah kunjungan semua waktu. */
export async function getRecentArticles(payload: Payload, limit = 4) {
  const res = await payload.find({
    collection: 'articles',
    draft: true,
    sort: '-updatedAt',
    limit,
    depth: 1,
    select: { title: true, slug: true, _status: true, publishedAt: true, updatedAt: true, category: true, cover: true },
  })
  const ids = res.docs.map((d) => d.id)
  const rows = ids.length
    ? await exec<{ article_id: number; total: string }>(
        payload,
        sql`SELECT article_id, SUM(views) AS total FROM article_views WHERE article_id IN (${sql.join(ids.map((id) => sql`${id}`), sql`, `)}) GROUP BY article_id`,
      )
    : []
  const views = new Map(rows.map((r) => [Number(r.article_id), Number(r.total)]))
  // Versi terbaru bisa berupa draf autosave padahal versi terbitnya masih online: tandai "Terbit · ada draf".
  const live = ids.length
    ? await payload.find({ collection: 'articles', where: { id: { in: ids } }, limit: ids.length, depth: 0, select: { _status: true, publishedAt: true } })
    : { docs: [] }
  const liveStatus = new Map(live.docs.map((d) => [d.id, statusOf(d)]))
  const giscus = await getGiscus()
  return Promise.all(
    res.docs.map(async (a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug ?? '',
      status: (statusOf(a) === 'draf' && liveStatus.get(a.id) === 'terbit' ? 'diubah' : statusOf(a)) as ArticleStatus,
      updatedAt: a.updatedAt,
      publishedAt: a.publishedAt ?? null,
      category: typeof a.category === 'object' && a.category ? { name: a.category.name, icon: a.category.icon } : null,
      cover: typeof a.cover === 'object' && a.cover ? (a.cover as Media) : null,
      views: views.get(a.id) ?? 0,
      comments: giscus && liveStatus.get(a.id) === 'terbit' ? await getCommentCount(a.slug ?? '') : null,
    })),
  )
}

export type Activity = {
  id: string
  kind: 'terbit' | 'draf' | 'pelanggan' | 'pengguna'
  title: string
  detail: string
  at: string
  href: string
}

const maskEmail = (email: string) => {
  const [name, domain] = email.split('@')
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, Math.min(6, name.length - 2)))}@${domain}`
}

/** Linimasa gabungan: artikel terbit, draf diperbarui, pelanggan baru, pengguna baru. */
export async function getActivity(payload: Payload, limit = 6): Promise<Activity[]> {
  const n = Math.max(limit, 8)
  const [published, drafts, subs, users] = await Promise.all([
    payload.find({ collection: 'articles', where: live(), sort: '-publishedAt', limit: n, depth: 0, select: { title: true, publishedAt: true } }),
    payload.find({
      collection: 'articles',
      draft: true,
      where: { _status: { equals: 'draft' } },
      sort: '-updatedAt',
      limit: n,
      depth: 0,
      select: { title: true, updatedAt: true },
    }),
    payload.find({ collection: 'subscribers', sort: '-createdAt', limit: n, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'users', sort: '-createdAt', limit: n, depth: 0, overrideAccess: true, select: { name: true, role: true, createdAt: true } }),
  ])
  const items: Activity[] = [
    ...published.docs.map((a) => ({
      id: `t${a.id}`,
      kind: 'terbit' as const,
      title: 'Artikel diterbitkan',
      detail: a.title ?? '',
      at: a.publishedAt ?? '',
      href: `/admin/collections/articles/${a.id}`,
    })),
    ...drafts.docs.map((a) => ({
      id: `d${a.id}`,
      kind: 'draf' as const,
      title: 'Draf diperbarui',
      detail: a.title ?? '',
      at: a.updatedAt,
      href: `/admin/collections/articles/${a.id}`,
    })),
    ...subs.docs.map((s) => ({
      id: `s${s.id}`,
      kind: 'pelanggan' as const,
      title: 'Pelanggan newsletter baru',
      detail: maskEmail(s.email),
      at: s.createdAt,
      href: `/admin/collections/subscribers/${s.id}`,
    })),
    ...users.docs.map((u) => ({
      id: `u${u.id}`,
      kind: 'pengguna' as const,
      title: 'Pengguna baru bergabung',
      detail: `${u.name} · ${u.role}`,
      at: u.createdAt,
      href: `/admin/collections/users/${u.id}`,
    })),
  ]
  return items.filter((i) => i.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}

/** Artikel paling banyak dibaca dalam rentang. */
export async function getTopArticles(payload: Payload, range: number, limit = 10) {
  const since = dayList(range)[0]
  const rows = await exec<{ article_id: number; total: string }>(
    payload,
    sql`SELECT article_id, SUM(views) AS total FROM article_views WHERE day >= ${since} AND article_id IS NOT NULL GROUP BY article_id ORDER BY total DESC LIMIT ${limit}`,
  )
  if (!rows.length) return []
  const res = await payload.find({
    collection: 'articles',
    where: { id: { in: rows.map((r) => Number(r.article_id)) } },
    limit,
    depth: 1,
    select: { title: true, slug: true, category: true },
  })
  const byId = new Map(res.docs.map((d) => [d.id, d]))
  return rows
    .map((r) => {
      const a = byId.get(Number(r.article_id))
      return a
        ? { id: a.id, title: a.title, slug: a.slug ?? '', category: typeof a.category === 'object' ? a.category?.name : null, views: Number(r.total) }
        : null
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
}

/** Kunjungan per kategori dalam rentang. */
export async function getCategoryViews(payload: Payload, range: number) {
  const since = dayList(range)[0]
  const rows = await exec<{ name: string | null; icon: string | null; total: string }>(
    payload,
    sql`SELECT c.name, c.icon, SUM(v.views) AS total
        FROM article_views v
        JOIN articles a ON a.id = v.article_id
        LEFT JOIN categories c ON c.id = a.category_id
        WHERE v.day >= ${since}
        GROUP BY c.name, c.icon ORDER BY total DESC`,
  )
  return rows.map((r) => ({ name: r.name ?? 'Tanpa kategori', icon: r.icon, views: Number(r.total) }))
}

export type SeoCheck = { key: string; label: string; ok: boolean; hint: string }

/** Audit SEO & GEO per artikel terbit; urut dari yang paling banyak masalah. */
export async function getSeoAudit(payload: Payload) {
  const res = await payload.find({
    collection: 'articles',
    where: live(),
    limit: 500,
    pagination: false,
    depth: 0,
    select: { title: true, slug: true, description: true, summary: true, cover: true, seo: true, sources: true, publishedAt: true, revisions: true },
  })
  const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString()
  return res.docs
    .map((a) => {
      const title = a.seo?.metaTitle || a.title
      const desc = a.description ?? ''
      const lastTouch = [a.publishedAt ?? '', ...(a.revisions ?? []).map((r) => r.date)].sort().pop() ?? ''
      const checks: SeoCheck[] = [
        { key: 'judul', label: 'Panjang judul', ok: title.length <= 65, hint: `${title.length} karakter; di atas 65 terpotong di hasil Google.` },
        {
          key: 'deskripsi',
          label: 'Meta description',
          ok: desc.length >= 70 && desc.length <= 160,
          hint: desc ? `${desc.length} karakter; idealnya 70–160.` : 'Kosong. Google akan memotong teks acak dari artikel.',
        },
        { key: 'ringkasan', label: 'Ringkasan (jawaban di depan)', ok: Boolean(a.summary), hint: 'Dipakai mesin jawaban AI sebagai kutipan utama.' },
        { key: 'sampul', label: 'Gambar sampul', ok: Boolean(a.cover), hint: 'Tanpa sampul, kartu artikel & pratinjau tautan memakai gambar otomatis.' },
        { key: 'sumber', label: 'Sumber rujukan', ok: (a.sources ?? []).length > 0, hint: 'Sumber meningkatkan kepercayaan (E-E-A-T) dan peluang dikutip AI.' },
        { key: 'segar', label: 'Diperbarui dalam setahun', ok: lastTouch >= yearAgo, hint: 'Artikel lama perlu ditinjau dan dicatat di riwayat revisi.' },
        { key: 'indeks', label: 'Boleh diindeks', ok: !a.seo?.noindex, hint: 'Artikel ini disembunyikan dari mesin pencari (noindex).' },
      ]
      const passed = checks.filter((c) => c.ok).length
      return { id: a.id, title: a.title, slug: a.slug ?? '', checks, score: Math.round((passed / checks.length) * 100) }
    })
    .sort((a, b) => a.score - b.score)
}

/** Rekap per bulan: artikel terbit, kunjungan, pelanggan baru. */
export async function getMonthlyReport(payload: Payload, months = 12) {
  const now = new Date()
  const keys = Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1 - i), 15))
    return d.toISOString().slice(0, 7)
  })
  const [articles, subs, views] = await Promise.all([
    payload.find({ collection: 'articles', where: live(), limit: 5000, pagination: false, depth: 0, select: { publishedAt: true } }),
    payload.find({ collection: 'subscribers', limit: 10000, pagination: false, depth: 0, overrideAccess: true, select: { createdAt: true } }),
    exec<{ month: string; total: string }>(payload, sql`SELECT substring(day, 1, 7) AS month, SUM(views) AS total FROM article_views GROUP BY month`),
  ])
  const monthOf = (iso: string) => jakartaDay(new Date(iso)).slice(0, 7)
  const viewMap = new Map(views.map((r) => [r.month, Number(r.total)]))
  return keys
    .map((month) => ({
      month,
      articles: articles.docs.filter((a) => a.publishedAt && monthOf(a.publishedAt) === month).length,
      views: viewMap.get(month) ?? 0,
      subscribers: subs.docs.filter((s) => monthOf(s.createdAt) === month).length,
    }))
    .reverse()
}

/** Umpan balik "membantu?" dalam rentang: persentase per artikel dan alasan terbaru. */
export async function getFeedback(payload: Payload, range: number) {
  const since = startOf(dayList(range)[0])
  const res = await payload.find({
    collection: 'article-feedback',
    where: { createdAt: { greater_than_equal: since } },
    sort: '-createdAt',
    limit: 2000,
    pagination: false,
    depth: 1,
    overrideAccess: true,
  })
  const per = new Map<number, { id: number; title: string; yes: number; no: number }>()
  const reasons: { id: number; article: string; articleId: number; reason: string; at: string }[] = []
  for (const f of res.docs) {
    const a = typeof f.article === 'object' && f.article ? f.article : null
    if (!a) continue
    const row = per.get(a.id) ?? { id: a.id, title: a.title, yes: 0, no: 0 }
    if (f.helpful) row.yes++
    else row.no++
    per.set(a.id, row)
    if (!f.helpful && f.reason && reasons.length < 8) reasons.push({ id: f.id, article: a.title, articleId: a.id, reason: f.reason, at: f.createdAt })
  }
  const rows = [...per.values()].sort((x, y) => y.no - x.no || y.yes + y.no - (x.yes + x.no))
  const yes = rows.reduce((n, r) => n + r.yes, 0)
  const no = rows.reduce((n, r) => n + r.no, 0)
  return { rows, reasons, yes, no }
}
