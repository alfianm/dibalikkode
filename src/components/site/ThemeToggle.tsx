'use client'

import { MoonIcon, SunIcon } from './Icons'

/** Skrip kecil di <head> agar tema terpasang sebelum halaman tergambar (tanpa kedip). */
export const themeScript = `(function(){try{var t=localStorage.getItem('dk-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})()`

export function ThemeToggle({ className = 'icon-btn' }: { className?: string }) {
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem('dk-theme', next)
    } catch {
      // Penyimpanan diblokir: tema tetap berganti untuk sesi ini.
    }
  }

  return (
    <button type="button" className={className} onClick={toggle} aria-label="Ganti tema terang/gelap">
      <SunIcon className="theme-dark-only" />
      <MoonIcon className="theme-light-only" />
    </button>
  )
}
