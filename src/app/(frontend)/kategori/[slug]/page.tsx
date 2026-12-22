import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AdSlot } from '@/components/ads/AdSlot'
import { Crumbs, Empty, JsonLd } from '@/components/site/Bits'
import { CategoryIcon } from '@/components/site/CategoryIcon'
import { CategoryLinks } from '@/components/site/CategoryLinks'
import { TileGrid } from '@/components/site/TileGrid'
import { getArticles, getCategories, getCategoryBySlug } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cat = await getCategoryBySlug(slug)
  if (!cat) return { title: 'Kategori tidak ditemukan', robots: { index: false } }
  return {
    title: `Artikel ${cat.name}`,
    description: cat.description || `Kumpulan artikel ${cat.name} di DibalikKode.`,
    alternates: { canonical: `/kategori/${cat.slug}` },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const cat = await getCategoryBySlug(slug)
  if (!cat) notFound()
  const { docs, totalDocs } = await getArticles({ limit: 60, where: { category: { equals: cat.id } } })

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `Artikel ${cat.name}`,
          description: cat.description,
          url: absoluteUrl(`/kategori/${cat.slug}`),
          inLanguage: 'id-ID',
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { href: '/kategori', label: 'Kategori' }, { label: cat.name }]} />
        <span className="list-hero__icon">
          <CategoryIcon icon={cat.icon} />
        </span>
        <h1>{cat.name}</h1>
        {cat.description && <p>{cat.description}</p>}
        <p className="count tnum">{totalDocs} artikel</p>
      </header>
      <div className="list-body">
        <CategoryLinks current={cat.slug ?? undefined} />
        {docs.length > 0 ? (
          <TileGrid docs={docs} ad={<AdSlot place="listFeed" />} />
        ) : (
          <Empty title={`Belum ada artikel ${cat.name}`}>
            <p>Tulisan pertama untuk topik ini sedang disiapkan.</p>
          </Empty>
        )}
      </div>
    </div>
  )
}
