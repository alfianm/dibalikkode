'use client'

import { useState } from 'react'

type Item = { id: number; title: string; category: string | null; publishedAt: string | null }

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

/** Formulir edisi newsletter: subjek, pengantar, pilihan artikel, kirim uji, lalu kirim ke semua pelanggan aktif. */
export function NewsletterComposer({
  defaultSubject,
  defaultIntro,
  articles,
  preselect,
  recipients,
  testEmail,
  enabled,
}: {
  defaultSubject: string
  defaultIntro: string
  articles: Item[]
  preselect: boolean
  recipients: number
  testEmail: string
  enabled: boolean
}) {
  const [subject, setSubject] = useState(defaultSubject)
  const [intro, setIntro] = useState(defaultIntro)
  const [picked, setPicked] = useState<number[]>(preselect ? articles.map((a) => a.id) : articles.slice(0, 3).map((a) => a.id))
  const [busy, setBusy] = useState<'uji' | 'kirim' | null>(null)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  const send = async (test: boolean) => {
    if (!test && !confirm(`Kirim "${subject}" ke ${recipients} pelanggan aktif? Email yang sudah terkirim tidak bisa ditarik.`)) return
    setBusy(test ? 'uji' : 'kirim')
    setResult(null)
    try {
      const res = await fetch('/api/newsletter/kirim', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subject, intro, articleIds: picked, test }),
      })
      const data = (await res.json().catch(() => ({}))) as { message?: string; sent?: number; failed?: number }
      if (!res.ok) throw new Error(data.message || `Gagal (${res.status})`)
      setResult({
        ok: true,
        text: test ? `Email uji terkirim ke ${testEmail}. Periksa kotak masuk (dan folder spam).` : `Terkirim ke ${data.sent} pelanggan${data.failed ? `, ${data.failed} gagal (lihat log server)` : ''}.`,
      })
      if (!test) setTimeout(() => location.reload(), 1500)
    } catch (err) {
      setResult({ ok: false, text: (err as Error).message })
    } finally {
      setBusy(null)
    }
  }

  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const disabled = !enabled || !subject.trim() || picked.length === 0 || busy !== null

  return (
    <form className="dk-form" onSubmit={(e) => e.preventDefault()}>
      <label>
        <span>Subjek</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} required />
      </label>
      <label>
        <span>Pengantar (opsional)</span>
        <textarea value={intro} onChange={(e) => setIntro(e.target.value)} rows={3} maxLength={2000} placeholder="Satu-dua kalimat pembuka dari redaksi." />
      </label>
      <fieldset>
        <legend>
          Artikel ({picked.length} dipilih){!preselect && articles.length ? ' · belum ada artikel baru sejak edisi terakhir' : ''}
        </legend>
        {articles.length ? (
          <ul className="dk-checks">
            {articles.map((a) => (
              <li key={a.id}>
                <label>
                  <input type="checkbox" checked={picked.includes(a.id)} onChange={() => toggle(a.id)} />
                  <span>
                    {a.title}
                    <small>
                      {a.category ?? 'Tanpa kategori'}
                      {a.publishedAt ? ` · ${dateFmt.format(new Date(a.publishedAt))}` : ''}
                    </small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="dk-empty">Belum ada artikel terbit.</p>
        )}
      </fieldset>
      <div className="dk-form__actions">
        <button type="button" className="dk-btn dk-btn--ghost" disabled={disabled} onClick={() => send(true)}>
          {busy === 'uji' ? 'Mengirim…' : 'Kirim uji ke saya'}
        </button>
        <button type="button" className="dk-btn" disabled={disabled || recipients === 0} onClick={() => send(false)}>
          {busy === 'kirim' ? 'Mengirim…' : `Kirim ke ${recipients} pelanggan`}
        </button>
      </div>
      {!enabled && <p className="dk-form__msg">Tombol aktif setelah SMTP diatur di server.</p>}
      {result && (
        <p className={`dk-form__msg ${result.ok ? 'is-ok' : 'is-error'}`} role="status">
          {result.text}
        </p>
      )}
    </form>
  )
}
