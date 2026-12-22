import type React from 'react'

import { ArticleTile } from '@/components/home/ArticleTile'
import { getCommentCounts, getViewTotals, type ArticleCard } from '@/lib/data'

const AD_AFTER = 6

/**
 * Grid kartu artikel untuk halaman daftar; mengambil jumlah dibaca & komentar sekaligus untuk semua kartu.
 * `ad` (opsional) mengisi satu sel di antara kartu ke-6 dan ke-7; daftar yang lebih pendek tanpa iklan.
 */
export async function TileGrid({ docs, headingLevel = 2, ad }: { docs: ArticleCard[]; headingLevel?: 2 | 3; ad?: React.ReactNode }) {
  const [views, comments] = await Promise.all([getViewTotals(docs.map((d) => d.id)), getCommentCounts(docs.map((d) => d.slug ?? ''))])
  return (
    <div className="tile-grid">
      {docs.map((a, i) => [
        ad && i === AD_AFTER && (
          <div key="iklan" className="tile-grid__cell">
            {ad}
          </div>
        ),
        <div key={a.id} className="tile-grid__cell">
          <ArticleTile article={a} views={views.get(a.id)} comments={comments.get(a.slug ?? '')} headingLevel={headingLevel} />
        </div>,
      ])}
    </div>
  )
}
