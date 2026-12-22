import type { Metadata } from 'next'

import { SeriesCard } from '@/components/series/SeriesCard'
import { Crumbs, Empty, JsonLd } from '@/components/site/Bits'
import { getSeriesList } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Seri belajar',
  description: 'Kumpulan artikel DibalikKode yang dibaca berurutan, dari dasar sampai bisa dipakai di proyek nyata.',
  alternates: { canonical: '/seri' },
}

export default async function SeriesIndex() {
  const list = await getSeriesList()
  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Seri belajar',
          url: absoluteUrl('/seri'),
          inLanguage: 'id-ID',
          hasPart: list.map((s) => ({ '@type': 'CreativeWorkSeries', name: s.title, url: absoluteUrl(`/seri/${s.slug}`) })),
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Seri belajar' }]} />
        <h1>Seri belajar</h1>
        <p>Artikel yang paling enak dibaca berurutan. Mulai dari bagian 1, setiap bagian menyambung ke bagian berikutnya.</p>
      </header>
      <div className="list-body">
        {list.length > 0 ? (
          <div className="series-grid">
            {list.map((s) => (
              <SeriesCard key={s.id} series={s} headingLevel={2} />
            ))}
          </div>
        ) : (
          <Empty title="Belum ada seri">
            <p>Seri dibuat redaksi dari Ruang Redaksi → Seri belajar.</p>
          </Empty>
        )}
      </div>
    </div>
  )
}
