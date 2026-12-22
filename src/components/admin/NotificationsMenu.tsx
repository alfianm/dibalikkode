'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { Activity } from '@/lib/admin-data'

import { ActivityIcon } from './ActivityIcon'
import { BellIcon } from './AdminIcons'
import { timeAgo } from './timeAgo'

const KEY = 'dk-notif-dilihat'

export function NotificationsMenu({ items }: { items: Activity[] }) {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const latest = items[0]?.at ?? ''

  useEffect(() => {
    try {
      setUnread(Boolean(latest) && (localStorage.getItem(KEY) ?? '') < latest)
    } catch {
      setUnread(false)
    }
  }, [latest])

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

  const toggle = () => {
    setOpen((o) => !o)
    setUnread(false)
    try {
      localStorage.setItem(KEY, latest)
    } catch {
      // Tanpa penyimpanan: titik merah muncul lagi di kunjungan berikutnya.
    }
  }

  return (
    <div className="dk-notif" ref={root}>
      <button
        ref={btn}
        type="button"
        className="dk-icon-btn"
        aria-label={unread ? 'Notifikasi, ada aktivitas baru' : 'Notifikasi'}
        aria-expanded={open}
        aria-controls="dk-notif-panel"
        onClick={toggle}
      >
        <BellIcon />
        {unread && <span className="dk-notif__dot" aria-hidden />}
      </button>
      <div id="dk-notif-panel" className="dk-notif__panel" hidden={!open}>
        <p className="dk-notif__title">Aktivitas terbaru</p>
        {items.length ? (
          <ul>
            {items.map((it) => (
              <li key={it.id}>
                <Link href={it.href} onClick={() => setOpen(false)}>
                  <ActivityIcon kind={it.kind} />
                  <span>
                    <strong>{it.title}</strong>
                    <span className="dk-notif__detail">{it.detail.trim() || '(Tanpa judul)'}</span>
                    <small>{timeAgo(it.at)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="dk-notif__empty">Belum ada aktivitas.</p>
        )}
        <Link className="dk-notif__all" href="/admin/aktivitas" onClick={() => setOpen(false)}>
          Lihat semua aktivitas
        </Link>
      </div>
    </div>
  )
}
