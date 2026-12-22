import type { AdminViewServerProps } from 'payload'

import { getMonthlyReport } from '@/lib/admin-data'

import { DownloadIcon, ReportIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { Card } from '../Widgets'

const numFmt = new Intl.NumberFormat('id-ID')
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export async function Laporan(props: AdminViewServerProps) {
  const rows = await getMonthlyReport(props.payload, 12)
  const totals = rows.reduce((t, r) => ({ articles: t.articles + r.articles, views: t.views + r.views, subscribers: t.subscribers + r.subscribers }), {
    articles: 0,
    views: 0,
    subscribers: 0,
  })
  const maxViews = Math.max(1, ...rows.map((r) => r.views))

  return (
    <AdminPage
      props={props}
      title="Laporan"
      description="Rekap 12 bulan terakhir: artikel terbit, kunjungan, dan pelanggan newsletter baru."
      actions={
        <a className="dk-btn" href="/api/laporan" download>
          <DownloadIcon /> Unduh CSV
        </a>
      }
    >
      <Card title="Rekap bulanan" icon={<ReportIcon className="dk-card__icon" />}>
        <div className="dk-table-wrap">
          <table className="dk-table">
            <thead>
              <tr>
                <th scope="col">Bulan</th>
                <th scope="col" className="num">
                  Artikel terbit
                </th>
                <th scope="col" className="num">
                  Kunjungan
                </th>
                <th scope="col" className="dk-table__barcol" aria-hidden />
                <th scope="col" className="num">
                  Pelanggan baru
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <th scope="row">{monthFmt.format(new Date(`${r.month}-15T00:00:00Z`))}</th>
                  <td className="num">{numFmt.format(r.articles)}</td>
                  <td className="num">{numFmt.format(r.views)}</td>
                  <td className="dk-table__barcol">
                    <span className="dk-bar" aria-hidden>
                      <span style={{ width: `${(r.views / maxViews) * 100}%` }} />
                    </span>
                  </td>
                  <td className="num">{numFmt.format(r.subscribers)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total 12 bulan</th>
                <td className="num">{numFmt.format(totals.articles)}</td>
                <td className="num">{numFmt.format(totals.views)}</td>
                <td className="dk-table__barcol" />
                <td className="num">{numFmt.format(totals.subscribers)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="dk-card__note">Kunjungan mulai tercatat sejak fitur penghitung dipasang; bulan sebelumnya bernilai 0.</p>
      </Card>
    </AdminPage>
  )
}
