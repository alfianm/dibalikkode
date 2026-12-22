import type { Metadata } from 'next'
import Link from 'next/link'

import { Crumbs, Empty, JsonLd } from '@/components/site/Bits'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { getCategoryCounts } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Semua kategori',
  description: 'Jelajahi artikel DibalikKode menurut topik: AI, programming, software, infrastruktur, dan tools.',
  alternates: { canonical: '/kategori' },
}

export default async function CategoriesPage() {
  const categories = await getCategoryCounts()

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Semua kategori',
          url: absoluteUrl('/kategori'),
          inLanguage: 'id-ID',
          hasPart: categories.map((c) => ({ '@type': 'CollectionPage', name: c.name, url: absoluteUrl(`/kategori/${c.slug}`) })),
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Kategori' }]} />
        <h1>Semua kategori</h1>
        <p>Pilih topik untuk melihat semua artikelnya, dari yang terbaru.</p>
      </header>
      {categories.length > 0 ? (
        <ul className="cat-grid">
          {categories.map((c) => (
            <li key={c.id} className="cat-card">
              <span className="cat-card__icon">
                <CategoryIcon icon={c.icon} />
              </span>
              <h2>
                <Link href={`/kategori/${c.slug}`}>{c.name}</Link>
              </h2>
              {c.description && <p>{c.description}</p>}
              <span className="cat-card__count tnum">{c.count > 0 ? `${c.count} artikel` : 'Belum ada artikel'}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Belum ada kategori">
          <p>Kategori dibuat redaksi dari Ruang Redaksi → Kategori.</p>
        </Empty>
      )}
    </div>
  )
}
