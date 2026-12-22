import type { Metadata } from 'next'
import Link from 'next/link'

import { Crumbs, Empty, JsonLd } from '@/components/site/Bits'
import { getTerms } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Glosarium istilah',
  description: 'Penjelasan singkat istilah teknis yang muncul di artikel DibalikKode, dalam bahasa Indonesia.',
  alternates: { canonical: '/istilah' },
}

export default async function GlossaryPage() {
  const terms = await getTerms()
  const groups = new Map<string, typeof terms>()
  for (const t of terms) {
    const letter = t.term.trim()[0]?.toUpperCase() ?? '#'
    const key = /[A-Z]/.test(letter) ? letter : '#'
    groups.set(key, [...(groups.get(key) ?? []), t])
  }
  const letters = [...groups.keys()].sort()

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          '@id': absoluteUrl('/istilah'),
          name: 'Glosarium DibalikKode',
          inLanguage: 'id-ID',
          hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.short, url: absoluteUrl(`/istilah/${t.slug}`) })),
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Glosarium' }]} />
        <h1>Glosarium istilah</h1>
        <p>Istilah teknis yang sering muncul di artikel, dijelaskan singkat untuk pembaca yang baru mengenalnya. Di artikel, istilah bergaris titik-titik bisa diketuk.</p>
        <p className="count tnum">{terms.length} istilah</p>
      </header>
      <div className="list-body">
        {terms.length ? (
          <>
            <nav className="az" aria-label="Lompat ke huruf">
              {letters.map((l) => (
                <a key={l} href={`#huruf-${l}`}>
                  {l}
                </a>
              ))}
            </nav>
            {letters.map((l) => (
              <section key={l} className="glossary-group" aria-labelledby={`huruf-${l}`}>
                <h2 id={`huruf-${l}`}>{l}</h2>
                <dl className="glossary">
                  {groups.get(l)!.map((t) => (
                    <div key={t.id}>
                      <dt>
                        <Link href={`/istilah/${t.slug}`}>{t.term}</Link>
                      </dt>
                      <dd>{t.short}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </>
        ) : (
          <Empty title="Glosarium masih kosong">
            <p>Istilah ditambahkan redaksi dari Ruang Redaksi → Glosarium.</p>
          </Empty>
        )}
      </div>
    </div>
  )
}
