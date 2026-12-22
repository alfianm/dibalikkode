'use client'

import { useEffect, useState } from 'react'

const KEY = 'dk-umpan-balik'
type State = 'tanya' | 'alasan' | 'mengirim' | 'terima-kasih' | 'gagal'

const answered = (slug: string) => {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]).includes(slug)
  } catch {
    return false
  }
}
const remember = (slug: string) => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]
    localStorage.setItem(KEY, JSON.stringify([slug, ...list.filter((s) => s !== slug)].slice(0, 300)))
  } catch {
    // Tanpa penyimpanan: pertanyaan muncul lagi di kunjungan berikutnya.
  }
}

/** "Apakah artikel ini membantu?" — jawabannya masuk ke Ruang Redaksi sebagai bahan revisi. */
export function Feedback({ slug }: { slug: string }) {
  const [state, setState] = useState<State>('tanya')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (answered(slug)) setState('terima-kasih')
  }, [slug])

  const send = async (helpful: boolean, why = '') => {
    setState('mengirim')
    try {
      const res = await fetch('/api/umpan-balik', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slug, helpful, reason: why.trim().slice(0, 500) }),
      })
      if (!res.ok && res.status !== 429) throw new Error(String(res.status))
      remember(slug)
      setState('terima-kasih')
    } catch {
      setState('gagal')
    }
  }

  return (
    <section className="feedback" aria-labelledby="umpan-balik">
      <h2 id="umpan-balik" className="feedback__q">
        Apakah artikel ini membantu?
      </h2>
      {state === 'tanya' && (
        <div className="feedback__actions">
          <button type="button" className="btn btn--ghost" onClick={() => send(true)}>
            Ya, membantu
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setState('alasan')}>
            Kurang
          </button>
        </div>
      )}
      {state === 'alasan' && (
        <form
          className="feedback__form"
          onSubmit={(e) => {
            e.preventDefault()
            send(false, reason)
          }}
        >
          <label htmlFor="fb-alasan">Apa yang kurang? (opsional)</label>
          <textarea id="fb-alasan" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Misalnya: contoh kodenya tidak jalan, bagian X kurang jelas" />
          <div className="feedback__actions">
            <button type="submit" className="btn btn--primary">
              Kirim
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setState('tanya')}>
              Batal
            </button>
          </div>
        </form>
      )}
      {state === 'mengirim' && <p role="status">Mengirim…</p>}
      {state === 'terima-kasih' && <p role="status">Terima kasih. Masukanmu dibaca redaksi untuk memperbaiki artikel ini.</p>}
      {state === 'gagal' && (
        <p role="alert">
          Gagal mengirim.{' '}
          <button type="button" className="link-btn" onClick={() => setState('tanya')}>
            Coba lagi
          </button>
        </p>
      )}
    </section>
  )
}
