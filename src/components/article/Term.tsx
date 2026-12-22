'use client'

import { useEffect, useId, useRef, useState } from 'react'

/**
 * Istilah glosarium di dalam artikel: garis titik-titik, penjelasan singkat saat diarahkan, difokus, atau diketuk.
 * Tautan "Selengkapnya" menuju halaman istilah.
 */
export function Term({ text, term, short, slug }: { text: string; term: string; short: string; slug: string }) {
  const [open, setOpen] = useState(false)
  const [shift, setShift] = useState(0)
  const root = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const pointer = useRef<string>('')
  const id = useId()

  useEffect(() => {
    if (!open) return
    // Geser tooltip agar tidak keluar dari layar di sisi kanan/kiri.
    // clientWidth, bukan innerWidth: di HP innerWidth ikut melebar bila tooltip sempat keluar layar.
    const vw = document.documentElement.clientWidth
    const r = tip.current?.getBoundingClientRect()
    if (r) setShift(r.right > vw - 12 ? vw - 12 - r.right : r.left < 12 ? 12 - r.left : 0)
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      setShift(0)
    }
  }, [open])

  return (
    <span className="term" ref={root} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}>
      <button
        type="button"
        className="term__btn"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        // Mouse: hover sudah membuka, klik menjaga tetap terbuka. Sentuh & keyboard: klik membuka/menutup.
        onClick={() => (pointer.current === 'mouse' ? setOpen(true) : setOpen((o) => !o))}
        onKeyDown={() => (pointer.current = 'keyboard')}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(true)}
        onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && setOpen(false)}
      >
        {text}
      </button>
      <span ref={tip} id={id} role="tooltip" className="term__tip" hidden={!open} style={shift ? { left: shift } : undefined}>
        <strong>{term}</strong>
        <span>{short}</span>
        <a href={`/istilah/${slug}`}>Selengkapnya tentang {term}</a>
      </span>
    </span>
  )
}
