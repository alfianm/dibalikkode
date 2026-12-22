import type { Metadata } from 'next'

import { SavedList } from '@/components/reader/SavedList'
import { Crumbs } from '@/components/site/Bits'

export const metadata: Metadata = {
  title: 'Tersimpan',
  robots: { index: false, follow: true },
  alternates: { canonical: '/tersimpan' },
}

export default function SavedPage() {
  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Tersimpan' }]} />
        <h1>Tersimpan untuk nanti</h1>
        <p>Artikel yang kamu simpan di peramban ini. Tidak dikirim ke server dan tidak butuh akun.</p>
      </header>
      <div className="list-body">
        <SavedList />
      </div>
    </div>
  )
}
