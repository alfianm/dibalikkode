/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'

import { getArticles, getCategories, getPages, getSeriesList, getSettings } from '@/lib/data'
import { formatMediumDate } from '@/lib/site'

import { SearchIcon } from './Icons'
import { MainNav, MobileMenu, type NavEntry } from './MainNav'
import { SocialIcon, socialKind } from './SocialIcon'
import { ThemeToggle } from './ThemeToggle'

const LEGAL = [
  { slug: 'kebijakan-privasi', label: 'Kebijakan Privasi' },
  { slug: 'syarat-ketentuan', label: 'Syarat & Ketentuan' },
]

async function navEntries(): Promise<NavEntry[]> {
  const [categories, pages, latest, series] = await Promise.all([getCategories(), getPages(), getArticles({ limit: 3 }), getSeriesList()])
  const has = (slug: string) => pages.some((p) => p.slug === slug)
  return [
    { href: '/', label: 'Beranda' },
    {
      href: '/artikel',
      label: 'Artikel',
      children: [
        { href: '/artikel', label: 'Semua artikel', note: 'Arsip lengkap, terbaru di atas' },
        ...(series.length ? [{ href: '/seri', label: 'Seri belajar', note: `${series.length} seri, dibaca berurutan` }] : []),
        { href: '/istilah', label: 'Glosarium istilah', note: 'Arti istilah teknis, singkat' },
        { href: '/tersimpan', label: 'Tersimpan', note: 'Artikel yang kamu simpan untuk nanti' },
        ...latest.docs.map((a) => ({ href: `/artikel/${a.slug}`, label: a.title, note: formatMediumDate(a.publishedAt) })),
      ],
    },
    {
      href: '/kategori',
      label: 'Kategori',
      children: [
        ...categories.map((c) => ({ href: `/kategori/${c.slug}`, label: c.name })),
        { href: '/kategori', label: 'Semua kategori' },
      ],
    },
    ...(has('tentang') ? [{ href: '/tentang', label: 'Tentang' }] : []),
    ...(has('kontak') ? [{ href: '/kontak', label: 'Kontak' }] : []),
  ]
}

function Brand() {
  return (
    <>
      <img className="brand__icon theme-light-only" src="/brand/ikon.png" alt="" width={44} height={36} />
      <img className="brand__icon theme-dark-only" src="/brand/ikon-gelap.png" alt="" width={44} height={36} />
      <img className="brand__word theme-light-only" src="/brand/wordmark.png" alt="" width={175} height={24} />
      <img className="brand__word theme-dark-only" src="/brand/wordmark-gelap.png" alt="" width={175} height={24} />
    </>
  )
}

export async function SiteHeader() {
  const entries = await navEntries()

  return (
    <header className="site-header">
      <div className="wrap site-header__bar">
        <Link href="/" className="brand" aria-label="DibalikKode — beranda">
          <Brand />
        </Link>
        <nav className="site-nav" aria-label="Navigasi utama">
          <MainNav entries={entries} />
        </nav>
        <div className="header-actions">
          <form className="header-search header-search--bar" action="/cari" role="search">
            <SearchIcon />
            <input type="search" name="q" placeholder="Cari artikel..." aria-label="Cari artikel" />
          </form>
          <ThemeToggle className="theme-btn" />
          <MobileMenu entries={entries} />
        </div>
      </div>
    </header>
  )
}

export async function SiteFooter() {
  const [settings, pages, series] = await Promise.all([getSettings(), getPages(), getSeriesList()])
  const has = (slug: string) => pages.some((p) => p.slug === slug)
  const year = new Date().getFullYear()
  const links = [
    { href: '/', label: 'Beranda' },
    { href: '/artikel', label: 'Artikel' },
    { href: '/kategori', label: 'Kategori' },
    ...(series.length ? [{ href: '/seri', label: 'Seri' }] : []),
    { href: '/istilah', label: 'Istilah' },
    ...(has('tentang') ? [{ href: '/tentang', label: 'Tentang' }] : []),
    ...(has('kontak') ? [{ href: '/kontak', label: 'Kontak' }] : []),
  ]
  const social = [
    ...(settings.social ?? []).map((s) => ({ url: s.url, label: s.label, kind: socialKind(s.url), me: true })),
    { url: '/rss.xml', label: 'RSS', kind: 'rss', me: false },
  ]
  const legal = LEGAL.filter((l) => has(l.slug))

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__top">
        <Link href="/" className="site-footer__brand">
          <img src="/brand/logo-lengkap-gelap.png" alt={`${settings.siteName} — ${settings.tagline}`} width={250} height={48} loading="lazy" />
        </Link>
        <nav aria-label="Navigasi footer">
          <ul className="site-footer__nav">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="site-footer__social" aria-label="Ikuti DibalikKode">
          {social.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel={s.me ? 'me noopener' : undefined} aria-label={s.label} title={s.label}>
                <SocialIcon kind={s.kind} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="site-footer__base">
        <div className="wrap site-footer__base-inner">
          <span>
            © {year} {settings.siteName}. Hak cipta dilindungi.
          </span>
          <ul>
            {legal.map((l) => (
              <li key={l.slug}>
                <Link href={`/${l.slug}`}>{l.label}</Link>
              </li>
            ))}
            <li>
              <a href="/llms.txt">llms.txt</a>
            </li>
            <li>
              <a href="/sitemap.xml">Peta situs</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
