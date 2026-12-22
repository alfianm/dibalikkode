import 'server-only'

import { getArticlesFull, getSettings } from '@/lib/data'
import { toMarkdown } from '@/lib/lexical'
import { absoluteUrl, formatDate, isoDate } from '@/lib/site'
import type { Article, Category, Tag, User } from '@/payload-types'

export const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

const names = <T extends { name?: string | null }>(xs: unknown): string[] =>
  Array.isArray(xs) ? (xs.filter((x) => x && typeof x === 'object') as T[]).map((x) => x.name ?? '').filter(Boolean) : []

/** Satu artikel sebagai Markdown bersih dengan front matter — format yang paling mudah dicerna model bahasa. */
export const articleToMarkdown = (a: Article) => {
  const cat = typeof a.category === 'object' ? (a.category as Category) : null
  const authors = names<User>(a.authors)
  const tags = names<Tag>(a.tags)
  const url = absoluteUrl(`/artikel/${a.slug}`)
  const lines = [
    '---',
    `title: ${JSON.stringify(a.title)}`,
    `url: ${url}`,
    a.description ? `description: ${JSON.stringify(a.description)}` : null,
    authors.length ? `author: ${JSON.stringify(authors.join(', '))}` : null,
    cat ? `category: ${JSON.stringify(cat.name)}` : null,
    tags.length ? `tags: [${tags.map((t) => JSON.stringify(t)).join(', ')}]` : null,
    a.publishedAt ? `published: ${isoDate(a.publishedAt)}` : null,
    `updated: ${isoDate(a.updatedAt)}`,
    'language: id',
    '---',
    '',
    `# ${a.title}`,
    '',
    a.summary ? `> **Ringkasan:** ${a.summary}\n` : null,
    toMarkdown(a.content as any, absoluteUrl),
    '',
    (a.sources ?? []).length
      ? ['## Sumber', '', ...(a.sources ?? []).map((s) => `- [${s.title}](${s.url})${s.publisher ? ` — ${s.publisher}` : ''}`)].join('\n')
      : null,
    (a.revisions ?? []).length
      ? ['## Riwayat revisi', '', ...(a.revisions ?? []).map((r) => `- ${formatDate(r.date)}: ${r.note}`)].join('\n')
      : null,
  ]
  return lines.filter((l) => l !== null).join('\n') + '\n'
}

export const buildLlmsTxt = async (full: boolean) => {
  const [s, articles] = await Promise.all([getSettings(), getArticlesFull(full ? 200 : 100)])
  const head = [
    `# ${s.siteName}`,
    '',
    `> ${s.description}`,
    '',
    s.llmsIntro ||
      `${s.siteName} adalah publikasi teknologi independen berbahasa Indonesia. Setiap artikel diawali ringkasan singkat, mencantumkan penulis, tanggal terbit, riwayat revisi, dan sumber rujukan. Versi Markdown tiap artikel tersedia dengan menambahkan .md pada URL artikel.`,
    '',
  ]
  if (!full) {
    return [
      ...head,
      '## Artikel',
      '',
      ...articles.map(
        (a) => `- [${a.title}](${absoluteUrl(`/artikel/${a.slug}.md`)})${a.summary || a.description ? `: ${(a.summary || a.description || '').replace(/\s+/g, ' ')}` : ''}`,
      ),
      '',
      '## Lainnya',
      '',
      `- [Semua artikel](${absoluteUrl('/artikel')})`,
      `- [RSS](${absoluteUrl('/rss.xml')})`,
      `- [Teks lengkap semua artikel](${absoluteUrl('/llms-full.txt')})`,
      '',
    ].join('\n')
  }
  return [...head, ...articles.map((a) => articleToMarkdown(a))].join('\n\n')
}
