'use client'

import { useEffect, useState } from 'react'

type Status = 'baru' | 'sudah' | 'tidak-valid' | 'batas' | 'gagal'

const MESSAGES: Record<Status, string> = {
  baru: 'Terima kasih! Email kamu sudah terdaftar.',
  sudah: 'Email ini sudah terdaftar sebelumnya.',
  'tidak-valid': 'Alamat email belum benar. Periksa lagi, ya.',
  batas: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  gagal: 'Pendaftaran gagal karena gangguan di server. Coba lagi.',
}

/**
 * Formulir newsletter. Dengan JavaScript dikirim lewat fetch; tanpa JavaScript tetap berfungsi lewat POST biasa
 * yang kembali ke halaman ini dengan ?langganan=<status>.
 */
export function NewsletterForm({ source }: { source: string }) {
  const [status, setStatus] = useState<Status | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('langganan') as Status | null
    if (s && s in MESSAGES) setStatus(s)
  }, [])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSending(true)
    setStatus(null)
    try {
      const res = await fetch('/api/langganan', { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } })
      const data = (await res.json().catch(() => ({}))) as { status?: Status }
      const next = data.status && data.status in MESSAGES ? data.status : 'gagal'
      setStatus(next)
      if (next === 'baru' || next === 'sudah') form.reset()
    } catch {
      setStatus('gagal')
    } finally {
      setSending(false)
    }
  }

  const ok = status === 'baru' || status === 'sudah'
  return (
    <form className="newsletter__form" action="/api/langganan" method="post" onSubmit={onSubmit}>
      <input type="hidden" name="source" value={source} />
      {/* Jebakan bot: tidak terlihat dan tidak bisa difokus pengguna. */}
      <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      <div className="newsletter__row">
        <label htmlFor="nl-email" className="sr-only">
          Alamat email
        </label>
        <input
          id="nl-email"
          type="email"
          name="email"
          required
          maxLength={254}
          placeholder="Masukkan email kamu"
          autoComplete="email"
          aria-invalid={status === 'tidak-valid' || undefined}
          aria-describedby="nl-status"
        />
        <button type="submit" className="btn btn--primary" disabled={sending}>
          {sending ? 'Mengirim…' : 'Daftar'}
        </button>
      </div>
      <p id="nl-status" className={`newsletter__status${ok ? ' is-ok' : status ? ' is-error' : ''}`} role="status">
        {status ? MESSAGES[status] : ''}
      </p>
    </form>
  )
}
