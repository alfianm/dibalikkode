'use client'

import { useEffect, useRef } from 'react'

const SCRIPT_ID = 'dk-adsbygoogle'

/**
 * Unit AdSense berukuran pasti (ukurannya di CSS `.ad__ins`), jadi ruangnya sudah dipesan sejak awal
 * dan isi artikel tidak bergeser saat iklan datang. Dimuat baru saat slot mendekati layar: skrip Google
 * tidak ikut membebani pemuatan awal, dan pembaca yang tidak menggulir sampai slot tidak memuat iklan sama sekali.
 */
export function AdSense({ client, slot }: { client: string; slot: string }) {
  const ref = useRef<HTMLModElement>(null)

  useEffect(() => {
    const el = ref.current
    const box = el?.closest<HTMLElement>('.ad')
    if (!el || !box) return
    const cleanup: (() => void)[] = []

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        // Tunggu peramban senggang agar skrip iklan tidak bersaing dengan interaksi pembaca.
        const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1))
        idle(fill)
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    cleanup.push(() => io.disconnect())

    // Google tidak punya iklan untuk slot ini: sembunyikan kotaknya, tetapi hanya saat tidak terlihat
    // (di bawah layar, atau di atas layar bila peramban menjaga posisi baca), supaya teks tidak melompat.
    const mo = new MutationObserver(() => {
      if (el.dataset.adStatus !== 'unfilled') return
      mo.disconnect()
      const anchored = CSS.supports('overflow-anchor', 'auto')
      const hide = () => {
        const r = box.getBoundingClientRect()
        if (r.top > window.innerHeight || (anchored && r.bottom < 0)) {
          box.hidden = true
          return true
        }
        return false
      }
      if (hide()) return
      const watch = new IntersectionObserver((e) => !e[0].isIntersecting && hide() && watch.disconnect())
      watch.observe(box)
      cleanup.push(() => watch.disconnect())
    })
    mo.observe(el, { attributes: true, attributeFilter: ['data-ad-status'] })
    cleanup.push(() => mo.disconnect())

    function fill() {
      if (!document.getElementById(SCRIPT_ID)) {
        const s = document.createElement('script')
        s.id = SCRIPT_ID
        s.async = true
        s.crossOrigin = 'anonymous'
        s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`
        document.head.appendChild(s)
      }
      if (!el || el.dataset.adsbygoogleStatus) return
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] }
        ;(w.adsbygoogle = w.adsbygoogle || []).push({})
      } catch {
        // Pemblokir iklan atau unit yang sudah terisi: slot dibiarkan kosong.
      }
    }

    return () => cleanup.forEach((fn) => fn())
  }, [client])

  return <ins ref={ref} className="adsbygoogle ad__ins" data-ad-client={client} data-ad-slot={slot} />
}
