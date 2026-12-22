'use client'

import { useEffect, useState } from 'react'

import type { Heading } from '@/lib/lexical'

/** Daftar isi; penanda bagian aktif hanya peningkatan, tautannya tetap bekerja tanpa JavaScript. */
export function Toc({ headings, idPrefix = 'toc' }: { headings: Heading[]; idPrefix?: string }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[]
    if (els.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [headings])

  return (
    <nav className="toc" aria-labelledby={`${idPrefix}-judul`}>
      <p className="toc__title" id={`${idPrefix}-judul`}>
        Daftar isi
      </p>
      <ol>
        {headings
          .filter((h) => h.level <= 3)
          .map((h) => (
            <li key={h.id} className={`lvl-${h.level}`}>
              <a href={`#${h.id}`} aria-current={active === h.id ? 'true' : undefined}>
                {h.text}
              </a>
            </li>
          ))}
      </ol>
    </nav>
  )
}
