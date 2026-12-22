'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { ChevronDownIcon, CloseIcon, MenuIcon, SearchIcon } from './Icons'

export type NavLink = { href: string; label: string; note?: string }
export type NavEntry = NavLink & { children?: NavLink[] }

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

/** Menutup panel saat klik di luar atau Escape; Escape mengembalikan fokus ke tombol pembukanya. */
function useDismiss(open: boolean, close: () => void, root: React.RefObject<HTMLElement | null>, trigger: React.RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close, root, trigger])
}

function Dropdown({ entry, active }: { entry: NavEntry; active: boolean }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLLIElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const close = useRef(() => setOpen(false)).current
  useDismiss(open, close, root, trigger)

  return (
    <li
      ref={root}
      className="nav-drop"
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="site-nav__link"
        data-active={active || undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {entry.label}
        <ChevronDownIcon className="site-nav__caret" />
      </button>
      <div id={id} className="nav-menu" hidden={!open}>
        <ul>
          {entry.children?.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={close}>
                <span>{link.label}</span>
                {link.note && <small>{link.note}</small>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

export function MainNav({ entries }: { entries: NavEntry[] }) {
  const pathname = usePathname()
  return (
    <ul>
      {entries.map((entry) => {
        const active = isActive(pathname, entry.href)
        return entry.children?.length ? (
          <Dropdown key={entry.href} entry={entry} active={active} />
        ) : (
          <li key={entry.href}>
            <Link className="site-nav__link" href={entry.href} aria-current={active ? 'page' : undefined}>
              {entry.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Menu layar sempit: pencarian + semua tautan navigasi dalam satu panel. */
export function MobileMenu({ entries }: { entries: NavEntry[] }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const close = useRef(() => setOpen(false)).current
  useDismiss(open, close, root, trigger)

  return (
    <div ref={root} className="mobile-menu">
      <button
        ref={trigger}
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>
      <div id={id} className="mobile-menu__panel" hidden={!open}>
        <form className="header-search" action="/cari" role="search" onSubmit={close}>
          <SearchIcon />
          <input type="search" name="q" placeholder="Cari artikel..." aria-label="Cari artikel" />
        </form>
        <ul>
          {entries.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href} onClick={close} aria-current={isActive(pathname, entry.href) ? 'page' : undefined}>
                {entry.children?.length ? `Semua ${entry.label.toLowerCase()}` : entry.label}
              </Link>
              {entry.label === 'Kategori' && entry.children?.length ? (
                <ul className="mobile-menu__sub">
                  {entry.children
                    .filter((c) => c.href !== entry.href)
                    .map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={close}>
                          {c.label}
                        </Link>
                      </li>
                    ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
