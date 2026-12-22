import { getMonthlyReport } from '@/lib/admin-data'
import { getPayloadClient } from '@/lib/data'

/** CSV rekap bulanan untuk tombol "Unduh CSV" di Ruang Redaksi. Hanya untuk pengguna yang masuk. */
export async function GET(req: Request) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return new Response('Masuk ke Ruang Redaksi dulu.', { status: 401 })
  const rows = await getMonthlyReport(payload, 12)
  const csv = ['bulan,artikel_terbit,kunjungan,pelanggan_baru', ...rows.map((r) => `${r.month},${r.articles},${r.views},${r.subscribers}`)].join('\n')
  return new Response(`﻿${csv}\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="laporan-dibalikkode-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
