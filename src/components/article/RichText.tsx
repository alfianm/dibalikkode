import { RichText as LexicalRichText, type JSXConvertersFunction, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import type React from 'react'

import type { GlossaryTerm } from '@/lib/data'
import { createHeadingIdFactory, nodeText, type LexicalNode } from '@/lib/lexical'
import { mediaUrl } from '@/lib/site'
import type { Media } from '@/payload-types'

import { CodeBlock } from './CodeBlock'
import { HeadingLink } from './HeadingLink'
import { Term } from './Term'

/** Pencocok istilah: kata utuh (huruf/angka di kedua sisi tidak ikut), tidak peka huruf besar, istilah terpanjang dulu. */
function termMatcher(terms: GlossaryTerm[]) {
  const byKey = new Map<string, GlossaryTerm>()
  for (const t of terms) for (const k of [t.term, ...(t.aliases ?? [])]) if (k?.trim()) byKey.set(k.trim().toLowerCase(), t)
  if (!byKey.size) return null
  const alts = [...byKey.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return { re: new RegExp(`(?<![\\p{L}\\p{N}])(${alts.join('|')})(?![\\p{L}\\p{N}])`, 'giu'), byKey }
}

const SKIP_PARENTS = new Set(['heading', 'link', 'autolink'])

const internalDocToHref = ({ linkNode }: { linkNode: any }) => {
  const doc = linkNode.fields?.doc
  const value = doc?.value
  const slug = typeof value === 'object' ? value?.slug : undefined
  if (!slug) return '#'
  if (doc.relationTo === 'articles') return `/artikel/${slug}`
  if (doc.relationTo === 'categories') return `/kategori/${slug}`
  return `/${slug}`
}

/**
 * Konverter dibuat per render: id heading sama urutannya dengan daftar isi, dan setiap istilah glosarium
 * hanya ditandai pada kemunculan pertamanya di artikel ini.
 */
const makeConverters = (terms: GlossaryTerm[] = [], inject?: React.ReactNode): JSXConvertersFunction => {
  const makeId = createHeadingIdFactory()
  const matcher = termMatcher(terms)
  const used = new Set<number>()

  return ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({ internalDocToHref }),
    [INSERT_TYPE]: () => inject ?? null,
    heading: ({ node, nodesToJSX }) => {
      const Tag = (node as any).tag as 'h2' | 'h3' | 'h4'
      const text = nodeText(node as unknown as LexicalNode).trim()
      const id = makeId(text)
      return (
        <Tag id={id}>
          {nodesToJSX({ nodes: (node as any).children })}
          <HeadingLink id={id} label={text} />
        </Tag>
      )
    },
    text: (args) => {
      const base = typeof defaultConverters.text === 'function' ? defaultConverters.text(args as any) : (args.node as any).text
      const node = args.node as any
      // Hanya teks polos di paragraf/daftar: bukan judul, tautan, kode, atau teks bergaya.
      if (!matcher || node.format !== 0 || SKIP_PARENTS.has((args.parent as any)?.type)) return base
      const text: string = node.text ?? ''
      const out: React.ReactNode[] = []
      let last = 0
      for (const m of text.matchAll(matcher.re)) {
        const t = matcher.byKey.get(m[0].toLowerCase())
        if (!t || used.has(t.id)) continue
        used.add(t.id)
        out.push(text.slice(last, m.index), <Term key={m.index} text={m[0]} term={t.term} short={t.short} slug={t.slug ?? ''} />)
        last = (m.index ?? 0) + m[0].length
      }
      if (!out.length) return base
      out.push(text.slice(last))
      return <>{out}</>
    },
    upload: ({ node }) => {
      const media = (node as any).value as Media | undefined
      if (!media || typeof media !== 'object' || !media.url) return null
      return (
        <figure>
          <Image
            src={mediaUrl(media.url)}
            alt={media.alt}
            width={media.width ?? 1600}
            height={media.height ?? 900}
            sizes="(max-width: 800px) 100vw, 760px"
          />
          {(media.caption || media.credit) && (
            <figcaption>
              {media.caption}
              {media.caption && media.credit ? ' — ' : ''}
              {media.credit}
            </figcaption>
          )}
        </figure>
      )
    },
    table: (args) => {
      const base = defaultConverters.table as ((a: any) => React.ReactNode) | undefined
      return <div className="table-scroll">{base?.(args)}</div>
    },
    blocks: {
      code: ({ node }: { node: any }) => (
        <CodeBlock code={node.fields.code} language={node.fields.language} filename={node.fields.filename} />
      ),
      // Draf autosave bisa berisi blok yang belum diisi: lewati, jangan sampai halaman gagal dirender.
      callout: ({ node }: { node: any }) =>
        node.fields.body || node.fields.title ? (
          <aside className={`callout callout--${node.fields.tone ?? 'info'}`}>
            {node.fields.title && <strong className="callout__title">{node.fields.title}</strong>}
            {String(node.fields.body ?? '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((p: string, i: number) => (
                <p key={i}>{p}</p>
              ))}
          </aside>
        ) : null,
      faq: ({ node }: { node: any }) => {
        const items = (node.fields.items ?? []).filter((it: { question?: string; answer?: string }) => it?.question && it?.answer)
        if (!items.length) return null
        const heading = node.fields.heading || 'Pertanyaan yang sering diajukan'
        const id = makeId(heading)
        return (
          <section className="faq" aria-labelledby={id}>
            <h2 id={id}>{heading}</h2>
            {items.map((it: { id?: string; question: string; answer: string }, i: number) => (
              <details key={it.id ?? i}>
                <summary>{it.question}</summary>
                <p>{it.answer}</p>
              </details>
            ))}
          </section>
        )
      },
    },
  })
}

const INSERT_TYPE = 'dk-sisipan'

/**
 * Posisi sisipan (misalnya iklan) di tengah artikel: sebelum subjudul pertama setelah ±40% isi,
 * atau di antara dua paragraf bila tidak ada subjudul. Tidak pernah di awal atau di ujung; null untuk artikel pendek.
 */
function insertIndex(children: { type?: string }[]) {
  const n = children.length
  if (n < 8) return null
  const from = Math.max(3, Math.floor(n * 0.4))
  for (let i = from; i < n - 2; i++) if (children[i].type === 'heading') return i
  for (let i = from; i < n - 2; i++) if (children[i - 1].type === 'paragraph' && children[i].type === 'paragraph') return i
  return null
}

export function RichText({
  data,
  className = 'prose',
  terms,
  inject,
}: {
  data: any
  className?: string
  terms?: GlossaryTerm[]
  /** Disisipkan sekali di tengah isi; dilewati pada artikel pendek. */
  inject?: React.ReactNode
}) {
  if (!data?.root) return null
  const at = inject ? insertIndex(data.root.children ?? []) : null
  const content =
    at == null
      ? data
      : { ...data, root: { ...data.root, children: [...data.root.children.slice(0, at), { type: INSERT_TYPE, version: 1 }, ...data.root.children.slice(at)] } }
  return <LexicalRichText data={content} converters={makeConverters(terms, inject)} className={className} />
}
