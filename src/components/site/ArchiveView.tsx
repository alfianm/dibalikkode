import { Crumbs, Empty, Pager } from '@/components/site/Bits'
import type { ArticleCard } from '@/lib/data'

import { AdSlot } from '@/components/ads/AdSlot'
import { ContinueReading } from '@/components/reader/ContinueReading'

import { CategoryLinks } from './CategoryLinks'
import { LevelLinks } from './LevelLinks'
import { TileGrid } from './TileGrid'

export function ArchiveView({
  page,
  totalPages,
  totalDocs,
  docs,
}: {
  page: number
  totalPages: number
  totalDocs: number
  docs: ArticleCard[]
}) {
  return (
    <div className="wrap">
      <ContinueReading />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Artikel' }]} />
        <h1>Semua artikel</h1>
        <p>Semua tulisan DibalikKode tentang AI, programming, software, dan infrastruktur, dari yang paling baru.</p>
        <p className="count tnum">
          {totalDocs} artikel{totalPages > 1 ? ` · halaman ${page} dari ${totalPages}` : ''}
        </p>
      </header>
      <div className="list-body">
        <CategoryLinks />
        <LevelLinks />
        {docs.length > 0 ? <TileGrid docs={docs} ad={<AdSlot place="listFeed" />} /> : <Empty title="Belum ada artikel di halaman ini" />}
        <Pager page={page} totalPages={totalPages} hrefFor={(p) => (p === 1 ? '/artikel' : `/artikel/halaman/${p}`)} />
      </div>
    </div>
  )
}
