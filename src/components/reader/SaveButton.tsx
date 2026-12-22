'use client'

import { useCallback } from 'react'

import { getSaved, toggleSaved, useStore, type Saved } from './store'

const none: Saved[] = []

/** Simpan artikel untuk dibaca nanti (di peramban ini). Daftarnya ada di /tersimpan. */
export function SaveButton({ item }: { item: Omit<Saved, 'at'> }) {
  const saved = useStore(getSaved, none)
  const isSaved = saved.some((s) => s.slug === item.slug)
  const toggle = useCallback(() => toggleSaved({ ...item, at: Date.now() }), [item])
  return (
    <button type="button" className={`save-btn${isSaved ? ' is-saved' : ''}`} aria-pressed={isSaved} onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
      </svg>
      {isSaved ? 'Tersimpan' : 'Simpan untuk nanti'}
    </button>
  )
}
