/**
 * Utilitas membaca JSON Lexical tanpa bergantung pada editor:
 * dipakai untuk daftar isi, waktu baca, FAQ JSON-LD, dan versi Markdown (GEO).
 */
import GithubSlugger from 'github-slugger'

export type LexicalNode = {
  type: string
  tag?: string
  text?: string
  format?: number | string
  listType?: 'bullet' | 'number' | 'check'
  checked?: boolean
  url?: string
  fields?: Record<string, any>
  value?: any
  children?: LexicalNode[]
  [key: string]: unknown
}

export type RichTextValue = { root: LexicalNode } | null | undefined

export type Heading = { id: string; text: string; level: 2 | 3 | 4 }

const IS_BOLD = 1
const IS_ITALIC = 2
const IS_STRIKE = 4
const IS_CODE = 16

export const nodeText = (node: LexicalNode): string => {
  if (node.type === 'text') return node.text ?? ''
  if (node.type === 'linebreak') return '\n'
  return (node.children ?? []).map(nodeText).join('')
}

const walk = (node: LexicalNode | undefined, visit: (n: LexicalNode) => void) => {
  if (!node) return
  visit(node)
  node.children?.forEach((c) => walk(c, visit))
}

/** Id heading dibuat dengan slugger yang sama di daftar isi dan di renderer. */
export const createHeadingIdFactory = () => {
  const slugger = new GithubSlugger()
  return (text: string) => slugger.slug(text) || 'bagian'
}

export const extractHeadings = (value: RichTextValue): Heading[] => {
  const out: Heading[] = []
  const makeId = createHeadingIdFactory()
  walk(value?.root, (n) => {
    if (n.type === 'heading' && n.tag && ['h2', 'h3', 'h4'].includes(n.tag)) {
      const text = nodeText(n).trim()
      out.push({ id: makeId(text), text, level: Number(n.tag[1]) as Heading['level'] })
    }
    // Blok FAQ merender H2 sendiri; urutannya harus sama dengan renderer.
    if (n.type === 'block' && n.fields?.blockType === 'faq') {
      const text = String(n.fields.heading || 'Pertanyaan yang sering diajukan')
      out.push({ id: makeId(text), text, level: 2 })
    }
  })
  return out
}

export const plainText = (value: RichTextValue): string => {
  const parts: string[] = []
  walk(value?.root, (n) => {
    if (n.type === 'text' && n.text) parts.push(n.text)
    if (n.type === 'block' && n.fields?.blockType === 'code') parts.push(String(n.fields.code ?? ''))
    if (n.type === 'block' && n.fields?.blockType === 'callout') parts.push(String(n.fields.body ?? ''))
    if (n.type === 'block' && n.fields?.blockType === 'faq') {
      for (const it of n.fields.items ?? []) parts.push(`${it?.question ?? ''} ${it?.answer ?? ''}`)
    }
  })
  return parts.join(' ')
}

/** 200 kata per menit: kecepatan baca teks teknis berbahasa Indonesia, dibulatkan ke atas. */
export const readingMinutes = (value: RichTextValue) => {
  const words = plainText(value).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export const extractFaq = (value: RichTextValue) => {
  const items: { question: string; answer: string }[] = []
  walk(value?.root, (n) => {
    if (n.type === 'block' && n.fields?.blockType === 'faq') {
      items.push(...(n.fields.items ?? []).filter((it: { question?: string; answer?: string }) => it?.question && it?.answer))
    }
  })
  return items
}

// ---------- Markdown ----------

const inlineMd = (nodes: LexicalNode[] = [], absolutize: (u: string) => string): string =>
  nodes
    .map((n) => {
      if (n.type === 'linebreak') return '  \n'
      if (n.type === 'text') {
        let t = n.text ?? ''
        const f = typeof n.format === 'number' ? n.format : 0
        if (f & IS_CODE) return '`' + t + '`'
        if (f & IS_BOLD) t = `**${t}**`
        if (f & IS_ITALIC) t = `_${t}_`
        if (f & IS_STRIKE) t = `~~${t}~~`
        return t
      }
      if (n.type === 'link' || n.type === 'autolink') {
        const url = n.fields?.url ?? n.url ?? ''
        return `[${inlineMd(n.children, absolutize)}](${absolutize(url)})`
      }
      return inlineMd(n.children, absolutize)
    })
    .join('')

const blockMd = (n: LexicalNode, absolutize: (u: string) => string, depth = 0): string => {
  switch (n.type) {
    case 'paragraph':
      return inlineMd(n.children, absolutize)
    case 'heading':
      return `${'#'.repeat(Number(n.tag?.[1] ?? 2))} ${inlineMd(n.children, absolutize)}`
    case 'quote':
      return inlineMd(n.children, absolutize)
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n')
    case 'list':
      return (n.children ?? [])
        .map((li, i) => {
          const nested = (li.children ?? []).filter((c) => c.type === 'list')
          const inline = (li.children ?? []).filter((c) => c.type !== 'list')
          const bullet =
            n.listType === 'number' ? `${i + 1}.` : n.listType === 'check' ? `- [${li.checked ? 'x' : ' '}]` : '-'
          const pad = '  '.repeat(depth)
          const line = `${pad}${bullet} ${inlineMd(inline, absolutize)}`
          return [line, ...nested.map((l) => blockMd(l, absolutize, depth + 1))].join('\n')
        })
        .join('\n')
    case 'horizontalrule':
      return '---'
    case 'upload': {
      const v = n.value as { url?: string; alt?: string } | undefined
      return v?.url ? `![${v.alt ?? ''}](${absolutize(v.url)})` : ''
    }
    case 'block': {
      const f = n.fields ?? {}
      if (f.blockType === 'code') return f.code?.trim() ? '```' + (f.language ?? '') + '\n' + f.code + '\n```' : ''
      if (f.blockType === 'callout') return f.body ? `> **${f.title || 'Catatan'}:** ${f.body}` : ''
      if (f.blockType === 'faq')
        return [
          `## ${f.heading || 'Pertanyaan yang sering diajukan'}`,
          ...(f.items ?? []).filter((it: any) => it?.question && it?.answer).map((it: any) => `### ${it.question}\n\n${it.answer}`),
        ].join('\n\n')
      return ''
    }
    default:
      return inlineMd(n.children, absolutize)
  }
}

export const toMarkdown = (value: RichTextValue, absolutize: (u: string) => string = (u) => u) =>
  (value?.root?.children ?? [])
    .map((n) => blockMd(n, absolutize))
    .filter((s) => s.trim().length > 0)
    .join('\n\n')
