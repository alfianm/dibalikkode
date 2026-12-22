import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/article/RichText'
import { Crumbs, JsonLd } from '@/components/site/Bits'
import { TileGrid } from '@/components/site/TileGrid'
import { getTermBySlug, getTerms } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

import '../../article.css'

export const revalidate = 600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getTerms()).filter((t) => t.slug).map((t) => ({ slug: t.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = await getTermBySlug(slug)
  if (!t) return { title: 'Istilah tidak ditemukan', robots: { index: false } }
  return { title: `Apa itu ${t.term}?`, description: t.short, alternates: { canonical: `/istilah/${t.slug}` } }
}

export default async function TermPage({ params }: Props) {
  const { slug } = await params
  const t = await getTermBySlug(slug)
  if (!t) notFound()
  const url = absoluteUrl(`/istilah/${t.slug}`)

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          '@id': url,
          name: t.term,
          alternateName: t.aliases ?? undefined,
          description: t.short,
          url,
          inDefinedTermSet: absoluteUrl('/istilah'),
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { href: '/istilah', label: 'Glosarium' }, { label: t.term }]} />
        <h1>{t.term}</h1>
        <p className="term-lead">{t.short}</p>
        {(t.aliases ?? []).length > 0 && <p className="count">Disebut juga: {t.aliases!.join(', ')}</p>}
      </header>
      <div className="list-body">
        {t.body && (
          <div style={{ maxWidth: 'var(--article-max-width)' }}>
            <RichText data={t.body} />
          </div>
        )}
        {t.relatedArticles.length > 0 && (
          <section aria-labelledby="dibahas-di">
            <div className="bar-head">
              <h2 id="dibahas-di">Dibahas di artikel</h2>
            </div>
            <TileGrid docs={t.relatedArticles} headingLevel={3} />
          </section>
        )}
        <p>
          <Link className="more-link" href="/istilah">
            Semua istilah
          </Link>
        </p>
      </div>
    </div>
  )
}
