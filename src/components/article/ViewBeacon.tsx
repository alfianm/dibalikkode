'use client'

import { useEffect } from 'react'

/** Mengirim satu sinyal kunjungan per artikel per hari dari peramban ini. Tanpa cookie dan tanpa data pribadi. */
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `dk-baca:${slug}:${new Date().toDateString()}`
    try {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, '1')
    } catch {
      // Penyimpanan diblokir: tetap kirim; server yang menyaring kunjungan ganda.
    }
    const body = new Blob([JSON.stringify({ slug })], { type: 'application/json' })
    if (!navigator.sendBeacon?.('/api/kunjungan', body)) {
      fetch('/api/kunjungan', { method: 'POST', body, keepalive: true }).catch(() => {})
    }
  }, [slug])
  return null
}
