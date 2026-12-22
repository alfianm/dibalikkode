'use client'

import Link from 'next/link'
import { useState } from 'react'

import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ArrowRightIcon, GridIcon } from '@/components/site/Icons'

export type Chip = { slug: string; name: string; icon?: string | null }
export type GridItem = { id: number; cat: string | null; node: React.ReactNode }

const PER_VIEW = 6

/**
 * Deretan kategori + grid "Artikel Terbaru". Grid dirender di server (terlihat tanpa JavaScript);
 * memilih kategori menyaring kartu di tempat tanpa memuat halaman baru.
 */
export function LatestGrid({ chips, items }: { chips: Chip[]; items: GridItem[] }) {
  const [active, setActive] = useState<string | null>(null)
  const current = chips.find((c) => c.slug === active)
  const shown = items.filter((it) => !active || it.cat === active).slice(0, PER_VIEW)
  const allHref = current ? `/kategori/${current.slug}` : '/artikel'

  return (
    <>
      {chips.length > 0 && (
        <div className="cat-strip">
          <div className="cat-strip__chips" role="group" aria-label="Saring artikel terbaru menurut kategori">
            <button type="button" className="chip-btn" aria-pressed={active === null} onClick={() => setActive(null)}>
              <GridIcon />
              Semua
            </button>
            {chips.map((c) => (
              <button key={c.slug} type="button" className="chip-btn" aria-pressed={active === c.slug} onClick={() => setActive(c.slug)}>
                <CategoryIcon icon={c.icon} />
                {c.name}
              </button>
            ))}
          </div>
          <Link className="more-link" href="/kategori">
            Lihat semua <ArrowRightIcon />
          </Link>
        </div>
      )}

      <section aria-labelledby="terbaru" className="latest">
        <div className="bar-head">
          <h2 id="terbaru">{current ? `Terbaru di ${current.name}` : 'Artikel Terbaru'}</h2>
          <Link className="more-link" href={allHref}>
            {current ? `Semua artikel ${current.name}` : 'Lihat semua artikel'} <ArrowRightIcon />
          </Link>
        </div>
        {shown.length > 0 ? (
          <div className="tile-grid" aria-live="polite">
            {shown.map((it) => (
              <div key={it.id} className="tile-grid__cell">
                {it.node}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty empty--inline">
            <p>Belum ada artikel lain di kategori ini selain sorotan di atas.</p>
            <Link className="btn btn--ghost" href={allHref}>
              Buka halaman kategori
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
