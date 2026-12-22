'use client'

/* eslint-disable @next/next/no-img-element */
import { useNav } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import {
  ChartIcon,
  ChevronRightIcon,
  ExternalIcon,
  FileTextIcon,
  FolderIcon,
  GlobeIcon,
  HashIcon,
  HomeIcon,
  BookIcon,
  ImageIcon,
  LayersIcon,
  LogOutIcon,
  MessageIcon,
  PageIcon,
  ReportIcon,
  SearchIcon,
  SendIcon,
  MegaphoneIcon,
  SettingsIcon,
  TerminalIcon,
  UsersIcon,
} from './AdminIcons'
import { initials } from './initials'

export type NavItem = { href: string; label: string; icon: string; exact?: boolean }
export type NavGroup = { label?: string; items: NavItem[] }

const ICONS: Record<string, (p: React.SVGProps<SVGSVGElement>) => React.ReactElement> = {
  home: HomeIcon,
  artikel: FileTextIcon,
  seri: LayersIcon,
  kategori: FolderIcon,
  tag: HashIcon,
  glosarium: BookIcon,
  snippet: TerminalIcon,
  halaman: PageIcon,
  media: ImageIcon,
  komentar: MessageIcon,
  newsletter: SendIcon,
  pengguna: UsersIcon,
  analytics: ChartIcon,
  seo: SearchIcon,
  laporan: ReportIcon,
  iklan: MegaphoneIcon,
  pengaturan: SettingsIcon,
}

export function NavShell({ groups, user }: { groups: NavGroup[]; user: { name: string; role: string; avatar: string | null } }) {
  const { navOpen, navRef, hydrated, shouldAnimate, setNavOpen } = useNav()
  const pathname = usePathname()
  const isActive = (item: NavItem) => (item.exact ? pathname === item.href || pathname === `${item.href}/` : pathname.startsWith(item.href))
  // Payload menutup sidebar di bawah 1440px; Ruang Redaksi menjaganya tetap terbuka di layar ≥1025px.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1025px)')
    if (!navOpen && desktop.matches) setNavOpen(true)
    const onChange = () => desktop.matches && setNavOpen(true)
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [navOpen, setNavOpen])

  // Di layar sempit sidebar menutupi konten: tutup setelah memilih menu.
  const closeOnMobile = () => {
    if (window.matchMedia('(max-width: 1024px)').matches) setNavOpen(false)
  }

  return (
    <aside
      className={['nav', 'dk-nav', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated'].filter(Boolean).join(' ')}
      inert={!navOpen ? true : undefined}
    >
      <div className="nav__scroll dk-nav__scroll" ref={navRef}>
        <Link href="/admin" className="dk-nav__brand" aria-label="DibalikKode — Dashboard" onClick={closeOnMobile}>
          <img src="/brand/ikon-gelap.png" alt="" width={40} height={33} />
          <img src="/brand/wordmark-gelap.png" alt="" width={140} height={19} />
        </Link>

        <nav className="dk-nav__menu" aria-label="Menu Ruang Redaksi">
          {groups.map((g, gi) => (
            <div key={gi} className="dk-nav__group">
              {g.label && <p className="dk-nav__label">{g.label}</p>}
              <ul>
                {g.items.map((item) => {
                  const Icon = ICONS[item.icon] ?? FileTextIcon
                  const active = isActive(item)
                  return (
                    <li key={item.href}>
                      <Link href={item.href} className="dk-nav__link" aria-current={active ? 'page' : undefined} onClick={closeOnMobile}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="dk-nav__site">
          <p className="dk-nav__site-title">
            <GlobeIcon /> Situs publik
          </p>
          <p>Lihat hasil perubahan seperti yang dilihat pembaca.</p>
          <a className="dk-nav__site-btn" href="/" target="_blank" rel="noopener">
            Buka situs <ExternalIcon />
          </a>
        </div>

        <div className="dk-nav__user">
          <Link href="/admin/account" className="dk-nav__account" onClick={closeOnMobile}>
            {user.avatar ? (
              <img className="dk-avatar" src={user.avatar} alt="" width={40} height={40} />
            ) : (
              <span className="dk-avatar dk-avatar--initial" aria-hidden>
                {initials(user.name)}
              </span>
            )}
            <span className="dk-nav__who">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
            <ChevronRightIcon className="dk-nav__chev" />
          </Link>
          <a href="/admin/logout" className="dk-nav__logout" aria-label="Keluar" title="Keluar">
            <LogOutIcon />
          </a>
        </div>
      </div>
    </aside>
  )
}
