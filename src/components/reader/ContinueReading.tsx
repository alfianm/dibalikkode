'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { getProgressMap, type Progress } from './store'

const DISMISS = 'dk-lanjut-tutup'

/** Pengingat kecil di pojok layar: artikel yang belum selesai dibaca (30 hari terakhir). Tidak menggeser tata letak. */
export function ContinueReading() {
  const [item, setItem] = useState<Progress | null>(null)

  useEffect(() => {
    let dismissed = ''
    try {
      dismissed = sessionStorage.getItem(DISMISS) ?? ''
    } catch {
      dismissed = ''
    }
    const monthAgo = Date.now() - 30 * 864e5
    const next = Object.values(getProgressMap())
      .filter((p) => !p.done && p.pct >= 0.05 && p.pct < 0.9 && p.at > monthAgo && p.slug !== dismissed)
      .sort((a, b) => b.at - a.at)[0]
    if (next) setItem(next)
  }, [])

  if (!item) return null
  return (
    <aside className="continue" aria-label="Lanjutkan membaca">
      <Link href={`/artikel/${item.slug}`} className="continue__link">
        <small>Lanjutkan membaca · {Math.round(item.pct * 100)}%</small>
        <strong>{item.title}</strong>
        <span className="continue__bar" aria-hidden>
          <span style={{ width: `${Math.round(item.pct * 100)}%` }} />
        </span>
      </Link>
      <button
        type="button"
        className="resume__close"
        aria-label="Tutup pengingat"
        onClick={() => {
          try {
            sessionStorage.setItem(DISMISS, item.slug)
          } catch {
            // Tanpa sessionStorage: pengingat muncul lagi di halaman berikutnya.
          }
          setItem(null)
        }}
      >
        ×
      </button>
    </aside>
  )
}
