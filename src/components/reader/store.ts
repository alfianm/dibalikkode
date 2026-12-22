'use client'

/**
 * Data pembaca yang disimpan di peramban (tanpa akun, tanpa dikirim ke server):
 * progres baca per artikel dan daftar "simpan untuk nanti".
 */
import { useEffect, useState } from 'react'

export type Progress = { slug: string; title: string; pct: number; y: number; done: boolean; at: number; cat?: string }
export type Saved = { slug: string; title: string; cat?: string; minutes?: number; description?: string; at: number }

const PROGRESS = 'dk-progres'
const SAVED = 'dk-tersimpan'
const EVENT = 'dk-pembaca'

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Penyimpanan penuh atau diblokir: fitur ini cukup tidak tersedia.
  }
  window.dispatchEvent(new Event(EVENT))
}

export const getProgressMap = () => read<Record<string, Progress>>(PROGRESS, {})
export const saveProgress = (p: Progress) => {
  const map = getProgressMap()
  const prev = map[p.slug]
  map[p.slug] = { ...p, pct: Math.max(p.pct, prev?.pct ?? 0), done: p.done || Boolean(prev?.done) }
  // Simpan paling banyak 200 artikel terakhir.
  const entries = Object.values(map).sort((a, b) => b.at - a.at).slice(0, 200)
  write(PROGRESS, Object.fromEntries(entries.map((e) => [e.slug, e])))
}

export const getSaved = () => read<Saved[]>(SAVED, [])
export const toggleSaved = (item: Saved) => {
  const list = getSaved()
  const exists = list.some((s) => s.slug === item.slug)
  write(SAVED, exists ? list.filter((s) => s.slug !== item.slug) : [item, ...list].slice(0, 300))
  return !exists
}
export const removeSaved = (slug: string) => write(SAVED, getSaved().filter((s) => s.slug !== slug))

/** Nilai dari penyimpanan peramban yang ikut berubah saat tab lain atau komponen lain memperbaruinya. */
export function useStore<T>(get: () => T, initial: T) {
  const [value, setValue] = useState<T>(initial)
  useEffect(() => {
    const sync = () => setValue(get())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [get])
  return value
}
