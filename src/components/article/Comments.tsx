'use client'

import { useEffect, useRef } from 'react'

import type { GiscusConfig } from '@/lib/data'

const themeOf = () => (document.documentElement.dataset.theme === 'dark' ? 'dark_dimmed' : 'light')

/**
 * Komentar Giscus. Skripnya baru dimuat saat bagian ini mendekati layar, jadi tidak membebani pemuatan halaman.
 * Tema mengikuti tombol terang/gelap situs.
 */
export function Comments({ config, term }: { config: GiscusConfig; term: string }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let loaded = false
    const load = () => {
      if (loaded) return
      loaded = true
      const s = document.createElement('script')
      s.src = 'https://giscus.app/client.js'
      s.async = true
      s.crossOrigin = 'anonymous'
      const attrs: Record<string, string> = {
        'data-repo': config.repo,
        'data-repo-id': config.repoId,
        'data-category': config.category,
        'data-category-id': config.categoryId,
        'data-mapping': 'specific',
        'data-term': term,
        'data-strict': '1',
        'data-reactions-enabled': '1',
        'data-emit-metadata': '0',
        'data-input-position': 'top',
        'data-theme': themeOf(),
        'data-lang': 'id',
        'data-loading': 'lazy',
      }
      for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v)
      el.appendChild(s)
    }
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && (load(), io.disconnect()), { rootMargin: '600px' })
    io.observe(el)

    const mo = new MutationObserver(() => {
      const frame = el.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: themeOf() } } }, 'https://giscus.app')
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [config, term])

  return <div ref={box} className="giscus" />
}
