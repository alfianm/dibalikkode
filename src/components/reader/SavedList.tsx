'use client'

import Link from 'next/link'

import { getProgressMap, getSaved, removeSaved, useStore, type Saved } from './store'

const none: Saved[] = []
const empty = {}

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export function SavedList() {
  const saved = useStore(getSaved, none)
  const progress = useStore(getProgressMap, empty as ReturnType<typeof getProgressMap>)
  if (!saved.length) {
    return (
      <div className="empty">
        <h2>Belum ada artikel tersimpan</h2>
        <p>Tekan “Simpan untuk nanti” di artikel mana pun. Daftarnya tersimpan di peramban ini, tanpa perlu akun.</p>
        <Link className="btn btn--ghost" href="/artikel">
          Jelajahi artikel
        </Link>
      </div>
    )
  }
  return (
    <ul className="saved-list">
      {saved.map((s) => {
        const p = progress[s.slug]
        return (
          <li key={s.slug} className="saved-item">
            <div>
              {s.cat && <span className="badge">{s.cat}</span>}
              <h2>
                <Link href={`/artikel/${s.slug}`}>{s.title}</Link>
              </h2>
              {s.description && <p>{s.description}</p>}
              <small>
                Disimpan {dateFmt.format(new Date(s.at))}
                {s.minutes ? ` · ${s.minutes} menit baca` : ''}
                {p ? (p.done ? ' · sudah dibaca' : ` · dibaca ${Math.round(p.pct * 100)}%`) : ''}
              </small>
            </div>
            <button type="button" className="btn btn--ghost" onClick={() => removeSaved(s.slug)} aria-label={`Hapus “${s.title}” dari daftar tersimpan`}>
              Hapus
            </button>
          </li>
        )
      })}
    </ul>
  )
}
