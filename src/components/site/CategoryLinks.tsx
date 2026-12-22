import Link from 'next/link'

import { getCategoryCounts } from '@/lib/data'

import { CategoryIcon } from './CategoryIcon'
import { GridIcon } from './Icons'

/** Deretan kategori berupa tautan (halaman arsip & kategori); yang sedang dibuka ditandai aria-current. */
export async function CategoryLinks({ current }: { current?: string }) {
  const categories = (await getCategoryCounts()).filter((c) => c.count > 0)
  if (!categories.length) return null
  return (
    <nav className="cat-strip" aria-label="Kategori">
      <div className="cat-strip__chips">
        <Link className="chip-btn" href="/artikel" aria-current={current ? undefined : 'page'}>
          <GridIcon />
          Semua
        </Link>
        {categories.map((c) => (
          <Link key={c.id} className="chip-btn" href={`/kategori/${c.slug}`} aria-current={current === c.slug ? 'page' : undefined}>
            <CategoryIcon icon={c.icon} />
            {c.name}
          </Link>
        ))}
      </div>
    </nav>
  )
}
