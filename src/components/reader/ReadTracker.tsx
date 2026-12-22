'use client'

import { useEffect, useRef, useState } from 'react'

import { getProgressMap, saveProgress } from './store'

/**
 * Mencatat sampai mana artikel dibaca (di peramban ini) dan menawarkan melanjutkan dari posisi terakhir.
 * Selesai = sudah melewati 90% isi artikel.
 */
export function ReadTracker({ slug, title, cat }: { slug: string; title: string; cat?: string }) {
  const [resume, setResume] = useState<{ pct: number; y: number } | null>(null)
  const max = useRef(0)

  useEffect(() => {
    const prev = getProgressMap()[slug]
    if (prev && !prev.done && prev.pct > 0.08 && prev.pct < 0.9 && scrollY < 200) setResume({ pct: prev.pct, y: prev.y })

    const body = document.querySelector<HTMLElement>('.post-grid .prose')
    if (!body) return
    let raf = 0
    let lastSave = 0
    const measure = () => {
      raf = 0
      const r = body.getBoundingClientRect()
      const pct = Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, r.height)))
      if (pct > 0.3) setResume(null)
      if (pct <= max.current + 0.01) return
      max.current = pct
      const now = Date.now()
      if (now - lastSave > 1500 || pct >= 0.9) {
        lastSave = now
        saveProgress({ slug, title, cat, pct, y: scrollY, done: pct >= 0.9, at: now })
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const flush = () => max.current > 0.02 && saveProgress({ slug, title, cat, pct: max.current, y: scrollY, done: max.current >= 0.9, at: Date.now() })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pagehide', flush)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('pagehide', flush)
      flush()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [slug, title, cat])

  if (!resume) return null
  return (
    <div className="resume" role="region" aria-label="Lanjutkan membaca">
      <span>
        Terakhir dibaca sampai <strong>{Math.round(resume.pct * 100)}%</strong>
      </span>
      <button
        type="button"
        className="btn btn--primary"
        onClick={() => {
          scrollTo({ top: resume.y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
          setResume(null)
        }}
      >
        Lanjutkan
      </button>
      <button type="button" className="resume__close" aria-label="Tutup" onClick={() => setResume(null)}>
        ×
      </button>
    </div>
  )
}
