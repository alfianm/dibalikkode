'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { FileTextIcon, FolderIcon, PageIcon, SearchIcon, ZapIcon } from './AdminIcons'

type Result = { group: string; label: string; hint?: string; href: string; icon: 'fitur' | 'artikel' | 'kategori' | 'halaman' }

const FEATURES: Omit<Result, 'group' | 'icon'>[] = [
  { label: 'Tulis artikel baru', href: '/admin/collections/articles/create', hint: 'Buat draf' },
  { label: 'Dashboard', href: '/admin' },
  { label: 'Artikel', href: '/admin/collections/articles' },
  { label: 'Seri belajar', href: '/admin/collections/series' },
  { label: 'Kategori', href: '/admin/collections/categories' },
  { label: 'Tag', href: '/admin/collections/tags' },
  { label: 'Snippet harian', href: '/admin/collections/snippets' },
  { label: 'Halaman', href: '/admin/collections/pages' },
  { label: 'Media', href: '/admin/collections/media' },
  { label: 'Komentar', href: '/admin/komentar' },
  { label: 'Newsletter', href: '/admin/newsletter', hint: 'Kirim edisi' },
  { label: 'Pelanggan newsletter', href: '/admin/collections/subscribers' },
  { label: 'Glosarium istilah', href: '/admin/collections/terms' },
  { label: 'Umpan balik artikel', href: '/admin/collections/article-feedback' },
  { label: 'Pengguna', href: '/admin/collections/users' },
  { label: 'Analytics', href: '/admin/analytics', hint: 'Kunjungan' },
  { label: 'Optimasi SEO', href: '/admin/seo' },
  { label: 'Laporan bulanan', href: '/admin/laporan' },
  { label: 'Aktivitas terbaru', href: '/admin/aktivitas' },
  { label: 'Pengaturan situs', href: '/admin/globals/site-settings' },
  { label: 'Akun saya', href: '/admin/account' },
]

const ICON = { fitur: ZapIcon, artikel: FileTextIcon, kategori: FolderIcon, halaman: PageIcon }

async function searchCollection(slug: string, field: string, q: string, signal: AbortSignal) {
  const qs = new URLSearchParams({ [`where[${field}][like]`]: q, limit: '5', depth: '0', [`select[${field}]`]: 'true' })
  if (slug !== 'categories') qs.set('draft', 'true')
  const res = await fetch(`/api/${slug}?${qs}`, { credentials: 'include', signal })
  if (!res.ok) return []
  const data = (await res.json()) as { docs: ({ id: number } & Record<string, string>)[] }
  return data.docs.map((d) => ({ id: d.id, label: d[field] }))
}

/** Pencarian global Ruang Redaksi (Ctrl/⌘ + K): fitur, artikel, kategori, halaman. */
export function Search() {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [remote, setRemote] = useState<Result[]>([])
  const [loading, setLoading] = useState(false)
  const [index, setIndex] = useState(0)
  const [mac, setMac] = useState(false)

  const open = useCallback(() => {
    dialog.current?.showModal()
    requestAnimationFrame(() => input.current?.select())
  }, [])

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const term = q.trim()
    setIndex(0)
    if (term.length < 2) {
      setRemote([])
      return
    }
    const ctrl = new AbortController()
    setLoading(true)
    const t = setTimeout(async () => {
      try {
        const [articles, categories, pages] = await Promise.all([
          searchCollection('articles', 'title', term, ctrl.signal),
          searchCollection('categories', 'name', term, ctrl.signal),
          searchCollection('pages', 'title', term, ctrl.signal),
        ])
        setRemote([
          ...articles.map((d) => ({ group: 'Artikel', label: d.label, href: `/admin/collections/articles/${d.id}`, icon: 'artikel' as const })),
          ...categories.map((d) => ({ group: 'Kategori', label: d.label, href: `/admin/collections/categories/${d.id}`, icon: 'kategori' as const })),
          ...pages.map((d) => ({ group: 'Halaman', label: d.label, href: `/admin/collections/pages/${d.id}`, icon: 'halaman' as const })),
        ])
      } catch {
        // Dibatalkan karena kata kunci berubah, atau jaringan putus: biarkan hasil fitur saja.
      } finally {
        setLoading(false)
      }
    }, 200)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [q])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const features = FEATURES.filter((f) => !term || f.label.toLowerCase().includes(term) || f.hint?.toLowerCase().includes(term))
      .slice(0, term ? 6 : 8)
      .map((f) => ({ ...f, group: 'Fitur', icon: 'fitur' as const }))
    return [...features, ...remote]
  }, [q, remote])

  const go = (r?: Result) => {
    if (!r) return
    dialog.current?.close()
    setQ('')
    router.push(r.href)
  }

  return (
    <div className="dk-search">
      <button type="button" className="dk-search__trigger" onClick={open} aria-haspopup="dialog">
        <SearchIcon />
        <span>Cari artikel, kategori, atau fitur…</span>
        <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <dialog
        ref={dialog}
        className="dk-palette"
        aria-label="Pencarian"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="dk-palette__box">
          <div className="dk-palette__field">
            <SearchIcon />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') setIndex((i) => Math.min(results.length - 1, i + 1))
                else if (e.key === 'ArrowUp') setIndex((i) => Math.max(0, i - 1))
                else if (e.key === 'Enter') go(results[index])
                else return
                e.preventDefault()
              }}
              placeholder="Ketik judul artikel, kategori, atau nama fitur"
              aria-label="Kata kunci"
              aria-controls="dk-palette-list"
              aria-activedescendant={results[index] ? `dk-r-${index}` : undefined}
              role="combobox"
              aria-expanded
              autoComplete="off"
            />
            <kbd>Esc</kbd>
          </div>
          <ul id="dk-palette-list" className="dk-palette__list" role="listbox" aria-label="Hasil">
            {results.map((r, i) => {
              const Icon = ICON[r.icon]
              const showGroup = i === 0 || results[i - 1].group !== r.group
              return (
                <li key={`${r.group}${r.href}`} role="presentation">
                  {showGroup && <p className="dk-palette__group">{r.group}</p>}
                  <button
                    id={`dk-r-${i}`}
                    type="button"
                    role="option"
                    aria-selected={i === index}
                    className="dk-palette__item"
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => go(r)}
                  >
                    <Icon />
                    <span>{r.label}</span>
                    {r.hint && <small>{r.hint}</small>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="dk-palette__foot" aria-live="polite">
            {loading ? 'Mencari…' : q.trim().length >= 2 && remote.length === 0 ? `Tidak ada konten yang cocok dengan “${q.trim()}”.` : '↑↓ pilih · Enter buka'}
          </p>
        </div>
      </dialog>
    </div>
  )
}
