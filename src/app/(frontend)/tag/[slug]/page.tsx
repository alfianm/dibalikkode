import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AdSlot } from '@/components/ads/AdSlot'
import { Crumbs, Empty } from '@/components/site/Bits'
import { TileGrid } from '@/components/site/TileGrid'
import { getArticles, getTagBySlug } from '@/lib/data'

export const revalidate = 600

/** Kosong = tidak dibangun saat build, tapi hasil render pertama disimpan (ISR). */
export const generateStaticParams = async () => []

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const tag = await getTagBySlug(slug)
  if (!tag) return { title: 'Tag tidak ditemukan', robots: { index: false } }
  return {
    title: `Tag: ${tag.name}`,
    description: `Artikel DibalikKode dengan tag ${tag.name}.`,
    alternates: { canonical: `/tag/${tag.slug}` },
  }
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params
  const tag = await getTagBySlug(slug)
  if (!tag) notFound()
  const { docs, totalDocs } = await getArticles({ limit: 60, where: { tags: { contains: tag.id } } })

  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { href: '/artikel', label: 'Artikel' }, { label: `#${tag.name}` }]} />
        <h1>#{tag.name}</h1>
        <p className="count tnum">{totalDocs} artikel</p>
      </header>
      <div className="list-body">{docs.length > 0 ? <TileGrid docs={docs} ad={<AdSlot place="listFeed" />} /> : <Empty title="Belum ada artikel dengan tag ini" />}</div>
    </div>
  )
}
