import Link from 'next/link'

import { ChevronLeft, ChevronRight } from '@/components/site/Chevrons'

export default function NotFound() {
  return (
    <section className="wrap list-hero" style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 72, marginBottom: 'var(--space-5)' }} aria-hidden>
        <ChevronLeft className="nf-chev" />
        <span style={{ font: '700 2.5rem/1 var(--font-heading)', color: 'var(--color-text-primary)' }}>404</span>
        <ChevronRight className="nf-chev nf-chev--r" />
      </div>
      <h1>Halaman ini tidak ada</h1>
      <p>Tautannya mungkin sudah berubah, atau artikelnya belum terbit. Coba cari, atau mulai dari daftar artikel.</p>
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)', flexWrap: 'wrap' }}>
        <Link className="btn btn--primary" href="/cari">
          Cari artikel
        </Link>
        <Link className="btn btn--ghost" href="/artikel">
          Semua artikel
        </Link>
      </div>
    </section>
  )
}
