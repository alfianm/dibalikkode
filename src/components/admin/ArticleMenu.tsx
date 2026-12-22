'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

import type { ArticleStatus } from '@/lib/admin-data'

import { MoreIcon } from './AdminIcons'

/** Menu titik tiga di baris artikel: sunting, lihat di situs, atau pratinjau draf. */
export function ArticleMenu({ id, slug, status, title }: { id: number; slug: string; status: ArticleStatus; title: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btn.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="dk-menu" ref={root}>
      <button
        ref={btn}
        type="button"
        className="dk-icon-btn dk-icon-btn--sm"
        aria-label={`Aksi untuk ${title}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      <ul id={menuId} className="dk-menu__list" hidden={!open}>
        <li>
          <Link href={`/admin/collections/articles/${id}`}>Sunting</Link>
        </li>
        {status === 'terbit' || status === 'diubah' ? (
          <li>
            <a href={`/artikel/${slug}`} target="_blank" rel="noopener">
              Lihat di situs
            </a>
          </li>
        ) : (
          <li>
            <a href={`/pratinjau?slug=${slug}`} target="_blank" rel="noopener">
              Pratinjau
            </a>
          </li>
        )}
        <li>
          <Link href={`/admin/collections/articles/${id}/versions`}>Riwayat versi</Link>
        </li>
      </ul>
    </div>
  )
}
