import Link from 'next/link'

import { ReadCheck } from '@/components/reader/ReadMarks'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon } from '@/components/site/Icons'
import type { SeriesWithParts } from '@/lib/data'

/** Kotak posisi di seri (di atas isi artikel): "Bagian 2 dari 5", daftar bagian bisa dibuka. */
export function SeriesBox({ series, currentId }: { series: SeriesWithParts; currentId: number }) {
  const index = series.parts.findIndex((p) => p.id === currentId)
  return (
    <details className="series-box">
      <summary>
        <span className="series-box__icon">
          <CategoryIcon icon={series.icon} />
        </span>
        <span className="series-box__text">
          <small>
            Bagian {index + 1} dari {series.parts.length} · Seri
          </small>
          <strong>{series.title}</strong>
        </span>
        <ChevronDownIcon className="series-box__caret" />
      </summary>
      <ol className="series-path series-path--compact">
        {series.parts.map((p, i) => (
          <li key={p.id} data-current={p.id === currentId || undefined} data-done={i < index || undefined}>
            <span className="series-path__num" aria-hidden>
              {i + 1}
            </span>
            {p.id === currentId ? (
              <span aria-current="page">{p.title}</span>
            ) : (
              <Link href={`/artikel/${p.slug}`}>{p.title}</Link>
            )}
            {p.id !== currentId && <ReadCheck slug={p.slug ?? ''} />}
          </li>
        ))}
      </ol>
      <p className="series-box__all">
        <Link href={`/seri/${series.slug}`}>Lihat halaman seri</Link>
      </p>
    </details>
  )
}

/** Tombol bagian sebelumnya / berikutnya di akhir artikel. */
export function SeriesPager({ series, currentId }: { series: SeriesWithParts; currentId: number }) {
  const index = series.parts.findIndex((p) => p.id === currentId)
  const prev = series.parts[index - 1]
  const next = series.parts[index + 1]
  if (!prev && !next) return null
  return (
    <nav className="series-pager" aria-label={`Navigasi seri ${series.title}`}>
      {prev ? (
        <Link className="series-pager__link" href={`/artikel/${prev.slug}`} rel="prev">
          <small>
            <ArrowLeftIcon /> Bagian {index}
          </small>
          <span>{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link className="series-pager__link series-pager__link--next" href={`/artikel/${next.slug}`} rel="next">
          <small>
            Bagian {index + 2} <ArrowRightIcon />
          </small>
          <span>{next.title}</span>
        </Link>
      ) : (
        <Link className="series-pager__link series-pager__link--next series-pager__link--done" href={`/seri/${series.slug}`}>
          <small>Seri selesai</small>
          <span>Kembali ke halaman seri</span>
        </Link>
      )}
    </nav>
  )
}
