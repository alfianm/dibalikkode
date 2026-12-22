import type { Metadata } from 'next'

import { Crumbs, Empty, Pager } from '@/components/site/Bits'
import { TileGrid } from '@/components/site/TileGrid'
import { searchArticles } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Cari artikel',
  robots: { index: false, follow: true },
  alternates: { canonical: '/cari' },
}

type Props = { searchParams: Promise<{ q?: string; halaman?: string }> }

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', halaman } = await searchParams
  const query = q.trim()
  const page = Math.max(1, Number(halaman) || 1)
  const res = query ? await searchArticles(query, page) : null

  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Cari' }]} />
        <h1>Cari artikel</h1>
        <form className="search-form" action="/cari" method="get" role="search">
          <label htmlFor="q" className="sr-only">
            Kata kunci
          </label>
          <input id="q" name="q" type="search" defaultValue={query} placeholder="Misalnya: docker, RAG, PostgreSQL" autoComplete="off" />
          <button className="btn btn--primary" type="submit">
            Cari
          </button>
        </form>
        {res && (
          <p className="count tnum" aria-live="polite">
            {res.totalDocs} hasil untuk “{query}”
          </p>
        )}
      </header>

      {res &&
        (res.docs.length > 0 ? (
          <div className="list-body">
            <TileGrid docs={res.docs} />
            <Pager
              page={res.page}
              totalPages={res.totalPages}
              hrefFor={(p) => `/cari?${new URLSearchParams({ q: query, halaman: String(p) }).toString()}`}
            />
          </div>
        ) : (
          <Empty title="Tidak ada artikel yang cocok">
            <p>Coba kata kunci yang lebih umum, atau jelajahi dari daftar semua artikel.</p>
            <a className="btn btn--ghost" href="/artikel">
              Lihat semua artikel
            </a>
          </Empty>
        ))}
    </div>
  )
}
