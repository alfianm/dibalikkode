import type { Metadata } from 'next'
import Link from 'next/link'

import { Crumbs } from '@/components/site/Bits'
import { unsubscribe } from '@/lib/unsubscribe'

export const metadata: Metadata = { title: 'Berhenti berlangganan', robots: { index: false, follow: false } }

type Props = { searchParams: Promise<{ token?: string; selesai?: string }> }

/**
 * Konfirmasi berhenti berlangganan. Membuka tautan saja tidak menghentikan langganan (pemindai tautan email
 * sering membukanya otomatis); pembaca menekan tombol dulu.
 */
export default async function UnsubscribePage({ searchParams }: Props) {
  const { token = '', selesai } = await searchParams

  async function confirm(formData: FormData) {
    'use server'
    const { redirect } = await import('next/navigation')
    const t = String(formData.get('token') ?? '')
    const email = await unsubscribe(t)
    redirect(`/langganan/berhenti?selesai=${email ? encodeURIComponent(email) : 'gagal'}`)
  }

  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Berhenti berlangganan' }]} />
        <h1>Berhenti berlangganan</h1>
        {selesai && selesai !== 'gagal' ? (
          <p>
            {selesai} tidak akan menerima newsletter lagi. Berubah pikiran? Daftar ulang kapan saja dari <Link href="/#langganan">beranda</Link>.
          </p>
        ) : selesai === 'gagal' || !token ? (
          <p>Tautan ini tidak dikenal atau sudah kedaluwarsa. Balas salah satu email newsletter dan redaksi akan menghapus alamatmu.</p>
        ) : (
          <>
            <p>Kamu tidak akan menerima rangkuman artikel DibalikKode lagi.</p>
            <form action={confirm} className="unsub-form">
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="btn btn--primary">
                Ya, berhenti berlangganan
              </button>
              <Link className="btn btn--ghost" href="/">
                Batal
              </Link>
            </form>
          </>
        )}
      </header>
    </div>
  )
}
