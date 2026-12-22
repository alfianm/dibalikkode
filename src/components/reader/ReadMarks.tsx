'use client'

import { getProgressMap, useStore } from './store'

const empty = {}

/** Garis progres di bawah sampul kartu artikel, dan label "Sudah dibaca". Ditumpuk di atas sampul: tidak menggeser tata letak. */
export function ReadBar({ slug }: { slug: string }) {
  const map = useStore(getProgressMap, empty as ReturnType<typeof getProgressMap>)
  const p = map[slug]
  if (!p || p.pct < 0.05) return null
  return p.done ? (
    <span className="read-done">Sudah dibaca</span>
  ) : (
    <span className="read-bar" role="img" aria-label={`Sudah dibaca ${Math.round(p.pct * 100)}%`}>
      <span style={{ width: `${Math.round(p.pct * 100)}%` }} />
    </span>
  )
}

/** Tanda centang untuk bagian seri yang sudah selesai dibaca. */
export function ReadCheck({ slug }: { slug: string }) {
  const map = useStore(getProgressMap, empty as ReturnType<typeof getProgressMap>)
  return map[slug]?.done ? <span className="read-check">✓ sudah dibaca</span> : null
}

/** "2 dari 5 bagian selesai" di kartu seri. Ruangnya sudah disediakan agar tidak menggeser tata letak. */
export function SeriesProgress({ slugs }: { slugs: string[] }) {
  const map = useStore(getProgressMap, empty as ReturnType<typeof getProgressMap>)
  const done = slugs.filter((s) => map[s]?.done).length
  const started = slugs.some((s) => (map[s]?.pct ?? 0) > 0.05)
  return (
    <p className="series-progress" aria-live="polite">
      {started ? (
        <>
          <span className="series-progress__bar" aria-hidden>
            <span style={{ width: `${(done / slugs.length) * 100}%` }} />
          </span>
          {done === slugs.length ? 'Seri ini sudah kamu tamatkan' : `${done} dari ${slugs.length} bagian selesai`}
        </>
      ) : null}
    </p>
  )
}
