import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Crumbs, Empty } from '@/components/site/Bits'
import { LevelLinks } from '@/components/site/LevelLinks'
import { TileGrid } from '@/components/site/TileGrid'
import { getArticles, LEVELS } from '@/lib/data'

export const revalidate = 600

type Props = { params: Promise<{ level: string }> }

const INTRO: Record<string, string> = {
  pemula: 'Tanpa prasyarat. Cocok kalau kamu baru mengenal topiknya.',
  menengah: 'Untuk yang sudah pernah memakai teknologinya dan ingin paham cara kerjanya.',
  lanjut: 'Pembahasan mendalam: performa, arsitektur, dan kasus pinggiran.',
}

export const generateStaticParams = async () => LEVELS.map((l) => ({ level: l.value }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params
  const l = LEVELS.find((x) => x.value === level)
  if (!l) return { title: 'Level tidak ditemukan', robots: { index: false } }
  return { title: `Artikel level ${l.label}`, description: INTRO[l.value], alternates: { canonical: `/artikel/level/${l.value}` } }
}

export default async function LevelPage({ params }: Props) {
  const { level } = await params
  const l = LEVELS.find((x) => x.value === level)
  if (!l) notFound()
  const { docs, totalDocs } = await getArticles({ limit: 60, where: { level: { equals: l.value } } })
  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { href: '/artikel', label: 'Artikel' }, { label: `Level ${l.label}` }]} />
        <h1>Level {l.label}</h1>
        <p>{INTRO[l.value]}</p>
        <p className="count tnum">{totalDocs} artikel</p>
      </header>
      <div className="list-body">
        <LevelLinks current={l.value} />
        {docs.length ? (
          <TileGrid docs={docs} />
        ) : (
          <Empty title={`Belum ada artikel level ${l.label.toLowerCase()}`}>
            <p>Level diatur redaksi di kolom samping setiap artikel.</p>
          </Empty>
        )}
      </div>
    </div>
  )
}
