import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ReadCheck } from '@/components/reader/ReadMarks'
import { asCategory, Crumbs, JsonLd } from '@/components/site/Bits'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ArrowRightIcon } from '@/components/site/Icons'
import { getSeriesBySlug, getSeriesList } from '@/lib/data'
import { absoluteUrl, formatMediumDate } from '@/lib/site'

export const revalidate = 600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getSeriesList()).map((s) => ({ slug: s.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = await getSeriesBySlug(slug)
  if (!s) return { title: 'Seri tidak ditemukan', robots: { index: false } }
  return {
    title: `Seri: ${s.title}`,
    description: s.description || `Seri ${s.parts.length} bagian di DibalikKode.`,
    alternates: { canonical: `/seri/${s.slug}` },
  }
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params
  const s = await getSeriesBySlug(slug)
  if (!s || s.parts.length === 0) notFound()
  const url = absoluteUrl(`/seri/${s.slug}`)

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWorkSeries',
          name: s.title,
          description: s.description || undefined,
          url,
          inLanguage: 'id-ID',
          hasPart: s.parts.map((a, i) => ({ '@type': 'TechArticle', position: i + 1, headline: a.title, url: absoluteUrl(`/artikel/${a.slug}`) })),
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { href: '/seri', label: 'Seri belajar' }, { label: s.title }]} />
        <span className="list-hero__icon">
          <CategoryIcon icon={s.icon} />
        </span>
        <h1>{s.title}</h1>
        {s.description && <p>{s.description}</p>}
        <p className="count tnum">
          {s.parts.length} bagian · sekitar {s.minutes} menit baca
        </p>
        <Link className="btn btn--primary btn--lg list-hero__cta" href={`/artikel/${s.parts[0].slug}`}>
          Mulai dari bagian 1 <ArrowRightIcon />
        </Link>
      </header>
      <ol className="series-path series-path--full list-body">
        {s.parts.map((a, i) => {
          const cat = asCategory(a.category)
          return (
            <li key={a.id}>
              <span className="series-path__num" aria-hidden>
                {i + 1}
              </span>
              <div className="series-path__body">
                <p className="series-path__meta">
                  Bagian {i + 1}
                  {cat ? ` · ${cat.name}` : ''} · {a.readingTime ?? 1} menit · {formatMediumDate(a.publishedAt)} <ReadCheck slug={a.slug ?? ''} />
                </p>
                <h2>
                  <Link href={`/artikel/${a.slug}`}>{a.title}</Link>
                </h2>
                {a.description && <p>{a.description}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
