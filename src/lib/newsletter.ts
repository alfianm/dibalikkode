import 'server-only'

import { randomBytes } from 'node:crypto'

import type { Payload, Where } from 'payload'

import { SITE_URL, absoluteUrl, formatDate } from '@/lib/site'
import type { Article, Category, Subscriber } from '@/payload-types'

/* Newsletter: rangkuman artikel terbaru, dikirim lewat adaptor email Payload (SMTP). */

export const emailConfigured = () => Boolean(process.env.SMTP_HOST)

const live = (): Where => ({
  and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }],
})

export async function lastIssue(payload: Payload) {
  const res = await payload.find({ collection: 'newsletter-issues', sort: '-sentAt', limit: 1, depth: 0, overrideAccess: true })
  return res.docs[0] ?? null
}

/** Artikel terbit sejak edisi terakhir (maks. 10). */
export async function newSince(payload: Payload, since?: string | null) {
  const res = await payload.find({
    collection: 'articles',
    where: since ? { and: [live(), { publishedAt: { greater_than: since } }] } : live(),
    sort: '-publishedAt',
    limit: 10,
    depth: 1,
    select: { title: true, slug: true, description: true, summary: true, category: true, readingTime: true, publishedAt: true },
  })
  return res.docs as Article[]
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Email HTML berbasis tabel (aman di Gmail/Outlook) + versi teks biasa. Warna mengikuti palet grafit situs. */
export function renderNewsletter({ subject, intro, articles, unsubscribeUrl }: { subject: string; intro?: string | null; articles: Article[]; unsubscribeUrl: string }) {
  const items = articles
    .map((a) => {
      const cat = typeof a.category === 'object' ? (a.category as Category)?.name : null
      const url = absoluteUrl(`/artikel/${a.slug}`)
      return `<tr><td style="padding:0 0 28px">
  ${cat ? `<p style="margin:0 0 6px;font:600 13px/1.4 Arial,sans-serif;color:#1c5bf0">${esc(cat)}</p>` : ''}
  <a href="${url}" style="font:700 20px/1.3 Arial,sans-serif;color:#1a1917;text-decoration:none">${esc(a.title)}</a>
  ${a.description ? `<p style="margin:8px 0 0;font:15px/1.6 Arial,sans-serif;color:#3f3d39">${esc(a.description)}</p>` : ''}
  <p style="margin:8px 0 0;font:13px/1.4 Arial,sans-serif;color:#6b6862">${a.readingTime ?? 1} menit baca · <a href="${url}" style="color:#1c5bf0">Baca artikel</a></p>
</td></tr>`
    })
    .join('')
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#f6f5f1">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5f1"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e4e2dc;border-radius:14px">
<tr><td style="padding:28px 32px 8px"><a href="${SITE_URL}" style="font:800 22px/1 Arial,sans-serif;color:#1a1917;text-decoration:none">&lt;/&gt; DibalikKode</a></td></tr>
<tr><td style="padding:12px 32px 4px"><h1 style="margin:0;font:700 24px/1.3 Arial,sans-serif;color:#1a1917">${esc(subject)}</h1>
${intro ? `<p style="margin:12px 0 0;font:16px/1.6 Arial,sans-serif;color:#3f3d39">${esc(intro).replace(/\n/g, '<br>')}</p>` : ''}</td></tr>
<tr><td style="padding:24px 32px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table></td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e4e2dc;font:13px/1.6 Arial,sans-serif;color:#6b6862">
Kamu menerima email ini karena berlangganan newsletter DibalikKode.<br>
<a href="${unsubscribeUrl}" style="color:#6b6862">Berhenti berlangganan</a> · <a href="${SITE_URL}" style="color:#6b6862">Buka situs</a></td></tr>
</table></td></tr></table></body></html>`
  const text = [
    subject,
    '',
    intro ?? '',
    '',
    ...articles.map((a) => `• ${a.title}\n  ${absoluteUrl(`/artikel/${a.slug}`)}`),
    '',
    `Berhenti berlangganan: ${unsubscribeUrl}`,
  ].join('\n')
  return { html, text }
}

export const defaultSubject = (automatic = false) => `${automatic ? 'Rangkuman mingguan' : 'Rangkuman'} DibalikKode — ${formatDate(new Date().toISOString())}`

const ensureToken = async (payload: Payload, s: Subscriber) => {
  if (s.token) return s.token
  const token = randomBytes(18).toString('base64url')
  await payload.update({ collection: 'subscribers', id: s.id, data: { token }, overrideAccess: true })
  return token
}

/**
 * Kirim satu edisi. `testTo` = kirim satu email uji saja (tidak dicatat sebagai edisi).
 * Pelanggan berstatus "berhenti" tidak pernah dikirimi.
 */
export async function sendNewsletter(
  payload: Payload,
  { subject, intro, articleIds, testTo, automatic = false }: { subject: string; intro?: string; articleIds: number[]; testTo?: string; automatic?: boolean },
) {
  if (!emailConfigured()) throw new Error('SMTP belum diatur')
  const found = await payload.find({ collection: 'articles', where: { and: [live(), { id: { in: articleIds } }] }, limit: articleIds.length || 1, depth: 1 })
  const byId = new Map((found.docs as Article[]).map((a) => [a.id, a]))
  const articles = articleIds.map((id) => byId.get(id)).filter((a): a is Article => Boolean(a))
  if (!articles.length) throw new Error('Pilih minimal satu artikel terbit')

  const send = (to: string, token: string) => {
    const unsubscribeUrl = absoluteUrl(`/langganan/berhenti?token=${token}`)
    const { html, text } = renderNewsletter({ subject, intro, articles, unsubscribeUrl })
    return payload.sendEmail({
      to,
      subject,
      html,
      text,
      headers: {
        'List-Unsubscribe': `<${absoluteUrl(`/api/langganan/berhenti?token=${token}`)}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })
  }

  if (testTo) {
    await send(testTo, 'contoh-tautan-uji')
    return { sent: 1, failed: 0, test: true }
  }

  const subs = await payload.find({
    collection: 'subscribers',
    where: { status: { not_equals: 'berhenti' } },
    limit: 100000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  let sent = 0
  let failed = 0
  const queue = [...(subs.docs as Subscriber[])]
  // Empat pengiriman bersamaan: cukup cepat tanpa membanjiri server SMTP.
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        try {
          await send(s.email, await ensureToken(payload, s))
          sent++
        } catch (err) {
          failed++
          payload.logger.error({ err, email: s.email }, '[newsletter] gagal mengirim')
        }
      }
    }),
  )
  const issue = await payload.create({
    collection: 'newsletter-issues',
    overrideAccess: true,
    data: { subject, intro, articles: articles.map((a) => a.id), automatic, sentAt: new Date().toISOString(), sentCount: sent, failedCount: failed },
  })
  return { sent, failed, test: false, issueId: issue.id }
}
