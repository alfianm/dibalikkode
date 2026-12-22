'use client'

import { useState } from 'react'

/** Tombol # di judul bagian: menyalin tautan langsung ke bagian itu. */
export function HeadingLink({ id, label }: { id: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const url = `${location.origin}${location.pathname}#${id}`
    history.replaceState(null, '', `#${id}`)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard ditolak: alamat di bilah browser sudah berisi tautan bagian.
    }
  }
  return (
    <button type="button" className="heading-link" onClick={copy} aria-label={`Salin tautan ke bagian “${label}”`}>
      <span aria-hidden>#</span>
      <span className="heading-link__done" role="status">
        {copied ? 'Tautan disalin' : ''}
      </span>
    </button>
  )
}
