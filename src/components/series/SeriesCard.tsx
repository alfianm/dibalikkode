import Link from 'next/link'

import { SeriesProgress } from '@/components/reader/ReadMarks'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ArrowRightIcon } from '@/components/site/Icons'
import type { SeriesWithParts } from '@/lib/data'

/** Kartu seri: jumlah bagian, total waktu baca, tiga bagian pertama sebagai jalur bernomor. */
export function SeriesCard({ series, headingLevel = 3 }: { series: SeriesWithParts; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const first = series.parts[0]
  return (
    <article className="series-card">
      <div className="series-card__head">
        <span className="series-card__icon">
          <CategoryIcon icon={series.icon} />
        </span>
        <p className="series-card__kicker">
          Seri · {series.parts.length} bagian · {series.minutes} menit
        </p>
      </div>
      <H className="series-card__title">
        <Link href={`/seri/${series.slug}`}>{series.title}</Link>
      </H>
      {series.description && <p className="series-card__desc">{series.description}</p>}
      <ol className="series-card__path">
        {series.parts.slice(0, 3).map((a, i) => (
          <li key={a.id}>
            <span className="series-card__num" aria-hidden>
              {i + 1}
            </span>
            <span className="series-card__part">{a.title}</span>
          </li>
        ))}
        {series.parts.length > 3 && <li className="series-card__more">+{series.parts.length - 3} bagian lagi</li>}
      </ol>
      <SeriesProgress slugs={series.parts.map((p) => p.slug ?? '')} />
      {first && (
        <Link className="more-link series-card__start" href={`/artikel/${first.slug}`}>
          Mulai dari bagian 1 <ArrowRightIcon />
        </Link>
      )}
    </article>
  )
}
