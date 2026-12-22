/* Pembangun JSON Lexical kecil untuk seed. Format teks: 1 tebal, 2 miring, 16 kode. */
import { randomBytes } from 'node:crypto'

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }
const oid = () => randomBytes(12).toString('hex')

type Inline = string | { t: string; f?: number } | { link: string; t: string }

const text = (t: string, format = 0) => ({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 })

const inline = (parts: Inline[]) =>
  parts.map((p) => {
    if (typeof p === 'string') return text(p)
    if ('link' in p) return { ...base, type: 'link', version: 3, fields: { url: p.link, newTab: false, linkType: 'custom' }, children: [text(p.t)] }
    return text(p.t, p.f ?? 0)
  })

export const b = (t: string) => ({ t, f: 1 })
export const c = (t: string) => ({ t, f: 16 })
export const a = (t: string, link: string) => ({ t, link })

export const p = (...parts: Inline[]) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: inline(parts) })
export const h2 = (t: string) => ({ ...base, type: 'heading', tag: 'h2', children: [text(t)] })
export const h3 = (t: string) => ({ ...base, type: 'heading', tag: 'h3', children: [text(t)] })
export const quote = (t: string) => ({ ...base, type: 'quote', children: [text(t)] })

export const ul = (items: Inline[][], ordered = false) => ({
  ...base,
  type: 'list',
  listType: ordered ? 'number' : 'bullet',
  start: 1,
  tag: ordered ? 'ol' : 'ul',
  children: items.map((it, i) => ({ ...base, type: 'listitem', value: i + 1, children: inline(it) })),
})

export const code = (language: string, src: string, filename?: string) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: oid(), blockName: '', blockType: 'code', language, code: src.trim(), filename: filename ?? null },
})

export const callout = (tone: 'info' | 'catatan' | 'peringatan', body: string, title?: string) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: oid(), blockName: '', blockType: 'callout', tone, title: title ?? null, body },
})

export const faq = (items: [string, string][], heading = 'Pertanyaan yang sering diajukan') => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: oid(), blockName: '', blockType: 'faq', heading, items: items.map(([question, answer]) => ({ id: oid(), question, answer })) },
})

export const doc = (...children: any[]): any => ({ root: { ...base, type: 'root', children } })
