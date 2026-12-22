import Link from 'next/link'

import { CodeBlock } from '@/components/article/CodeBlock'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ArrowRightIcon } from '@/components/site/Icons'
import type { Snippet } from '@/payload-types'

/** Kartu "Snippet hari ini": potongan kode singkat ber-highlight, bisa disalin. */
export function SnippetCard({ snippet }: { snippet: Snippet }) {
  const article = snippet.article && typeof snippet.article === 'object' ? snippet.article : null
  const live = article && article._status === 'published' && article.publishedAt && article.publishedAt <= new Date().toISOString()
  return (
    <section className="snippet-card" aria-labelledby="snippet-judul">
      <p className="snippet-card__kicker">
        <CategoryIcon icon="terminal" /> Snippet hari ini
      </p>
      <h2 id="snippet-judul" className="snippet-card__title">
        {snippet.title}
      </h2>
      <CodeBlock code={snippet.code} language={snippet.language} />
      {snippet.note && <p className="snippet-card__note">{snippet.note}</p>}
      {live && (
        <Link className="more-link" href={`/artikel/${article.slug}`}>
          Baca pembahasannya <ArrowRightIcon />
        </Link>
      )}
    </section>
  )
}
