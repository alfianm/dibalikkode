import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { dailyViews, getActivity, getKpis, getRecentArticles, parseRange } from '@/lib/admin-data'
import type { User } from '@/payload-types'

import {
  ChartIcon,
  FileTextIcon,
  FolderIcon,
  HandIcon,
  HistoryIcon,
  ImageIcon,
  LayersIcon,
  MailIcon,
  MessageIcon,
  PenIcon,
  SendIcon,
  SettingsIcon,
  UsersIcon,
  ZapIcon,
} from '../AdminIcons'
import { AreaChart } from '../charts/AreaChart'
import { RangeSelect } from '../RangeSelect'
import { RangeTabs } from '../RangeTabs'
import { ActivityList, Card, fmtCount, KpiCard, RecentArticles, SeeAll } from '../Widgets'

const numFmt = new Intl.NumberFormat('id-ID')
const avgFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })

/** Dashboard Ruang Redaksi: ringkasan rentang terpilih, grafik kunjungan, aksi cepat, artikel & aktivitas terbaru. */
export async function Dashboard(props: AdminViewServerProps) {
  const { payload, searchParams, initPageResult } = props
  const user = initPageResult.req.user as unknown as User | null
  const range = parseRange(searchParams?.rentang)
  const visible = initPageResult.visibleEntities.collections as string[]

  const [kpi, views, articles, activity] = await Promise.all([
    getKpis(payload, range),
    dailyViews(payload, range),
    getRecentArticles(payload, 4),
    getActivity(payload, 5),
  ])
  const firstName = (user?.name ?? '').split(' ')[0] || 'Redaksi'
  const viewsTotal = views.reduce((n, p) => n + p.value, 0)

  const quick = [
    { href: '/admin/collections/articles/create', title: 'Tulis artikel', hint: 'Buat draf baru', icon: <PenIcon />, show: visible.includes('articles') },
    { href: '/admin/collections/categories', title: 'Kelola kategori', hint: 'Atur kategori artikel', icon: <FolderIcon />, show: visible.includes('categories') },
    { href: '/admin/newsletter', title: 'Kelola newsletter', hint: 'Kirim rangkuman artikel', icon: <MailIcon />, show: visible.includes('subscribers') },
    { href: '/admin/globals/site-settings', title: 'Pengaturan', hint: 'Atur identitas situs', icon: <SettingsIcon />, show: initPageResult.visibleEntities.globals.includes('site-settings') },
    { href: '/admin/collections/series', title: 'Seri belajar', hint: 'Susun artikel berurutan', icon: <LayersIcon />, show: true },
    { href: '/admin/collections/media', title: 'Media', hint: 'Unggah gambar', icon: <ImageIcon />, show: visible.includes('media') },
  ]
    .filter((q) => q.show)
    .slice(0, 4)

  const articleTrend = kpi.articles.added > 0 ? 'up' : 'flat'
  const viewChange = kpi.views.change

  return (
    <div className="dk-page dk-dashboard">
      <header className="dk-hello">
        <span className="dk-hello__icon" aria-hidden>
          <HandIcon />
        </span>
        <div className="dk-hello__text">
          <h1>Selamat datang, {firstName}!</h1>
          <p>Berikut ringkasan aktivitas DibalikKode dalam {range} hari terakhir.</p>
        </div>
        <RangeSelect value={range} />
      </header>

      <section className="dk-kpis" aria-label="Ringkasan">
        <KpiCard
          tone="blue"
          icon={<FileTextIcon />}
          value={numFmt.format(kpi.articles.total)}
          label="Total artikel terbit"
          trend={{ dir: articleTrend, text: kpi.articles.added > 0 ? `+${kpi.articles.added} dalam ${range} hari` : 'Belum ada yang baru' }}
          series={kpi.articles.series.map((p) => p.value)}
        />
        <KpiCard
          tone="green"
          icon={<UsersIcon />}
          value={fmtCount(kpi.views.total)}
          label="Kunjungan artikel"
          trend={
            viewChange == null
              ? { dir: 'flat', text: kpi.views.total ? 'Periode pertama tercatat' : 'Belum ada kunjungan' }
              : { dir: viewChange > 0 ? 'up' : viewChange < 0 ? 'down' : 'flat', text: `${viewChange > 0 ? '+' : ''}${viewChange}% dari periode lalu` }
          }
          series={kpi.views.series.map((p) => p.value)}
        />
        <KpiCard
          tone="purple"
          icon={<MessageIcon />}
          value={kpi.comments.total != null ? fmtCount(kpi.comments.total) : '—'}
          label="Komentar"
          trend={{
            dir: 'flat',
            text: kpi.comments.configured ? (
              kpi.comments.total != null ? (
                `Dari ${kpi.comments.articles} artikel`
              ) : (
                'Giscus tidak terjangkau'
              )
            ) : (
              <Link href="/admin/komentar">Aktifkan komentar</Link>
            ),
          }}
        />
        <KpiCard
          tone="orange"
          icon={<SendIcon />}
          value={fmtCount(kpi.subscribers.total)}
          label="Pelanggan newsletter"
          trend={{ dir: kpi.subscribers.added > 0 ? 'up' : 'flat', text: kpi.subscribers.added > 0 ? `+${kpi.subscribers.added} dalam ${range} hari` : 'Belum ada yang baru' }}
          series={kpi.subscribers.series.map((p) => p.value)}
        />
      </section>

      <div className="dk-grid dk-grid--chart">
        <Card title="Statistik kunjungan" icon={<ChartIcon className="dk-card__icon" />} action={<RangeTabs value={range} base="/admin" />}>
          <p className="dk-card__sub">
            {numFmt.format(viewsTotal)} kunjungan · rata-rata {avgFmt.format(viewsTotal / range)} per hari
          </p>
          <AreaChart points={views} />
        </Card>
        <Card title="Aksi cepat" icon={<ZapIcon className="dk-card__icon" />}>
          <ul className="dk-quick">
            {quick.map((q) => (
              <li key={q.href}>
                <Link href={q.href}>
                  <span className="dk-quick__icon">{q.icon}</span>
                  <strong>{q.title}</strong>
                  <small>{q.hint}</small>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="dk-grid dk-grid--lists">
        <Card title="Artikel terbaru" icon={<FileTextIcon className="dk-card__icon" />} action={<SeeAll href="/admin/collections/articles" />}>
          <RecentArticles articles={articles} />
        </Card>
        <Card title="Aktivitas terbaru" icon={<HistoryIcon className="dk-card__icon" />} action={<SeeAll href="/admin/aktivitas" />}>
          <ActivityList items={activity} />
        </Card>
      </div>
    </div>
  )
}
