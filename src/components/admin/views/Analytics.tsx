import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { dailyViews, getCategoryViews, getFeedback, getTopArticles, parseRange, pctChange } from '@/lib/admin-data'

import { ChartIcon, FileTextIcon, FolderIcon, MessageIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { AreaChart } from '../charts/AreaChart'
import { RangeTabs } from '../RangeTabs'
import { Card, fmtCount, fmtDateTime } from '../Widgets'

const numFmt = new Intl.NumberFormat('id-ID')
const avgFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })

export async function Analytics(props: AdminViewServerProps) {
  const { payload, searchParams } = props
  const range = parseRange(searchParams?.rentang)
  const [views, prev, top, cats, feedback] = await Promise.all([
    dailyViews(payload, range),
    dailyViews(payload, range, range),
    getTopArticles(payload, range, 10),
    getCategoryViews(payload, range),
    getFeedback(payload, range),
  ])
  const answered = feedback.yes + feedback.no
  const total = views.reduce((n, p) => n + p.value, 0)
  const prevTotal = prev.reduce((n, p) => n + p.value, 0)
  const change = pctChange(total, prevTotal)
  const best = views.reduce((b, p) => (p.value > b.value ? p : b), views[0])
  const topMax = top[0]?.views ?? 1
  const catTotal = cats.reduce((n, c) => n + c.views, 0) || 1

  return (
    <AdminPage
      props={props}
      title="Analytics"
      description="Kunjungan artikel yang tercatat di situs: satu peramban dihitung sekali per artikel per hari, bot tidak dihitung."
      actions={<RangeTabs value={range} base="/admin/analytics" />}
    >
      <section className="dk-stats" aria-label="Ringkasan kunjungan">
        <div>
          <p>Total kunjungan</p>
          <strong>{numFmt.format(total)}</strong>
          <small>{change == null ? 'Belum ada pembanding' : `${change > 0 ? '+' : ''}${change}% dari ${range} hari sebelumnya`}</small>
        </div>
        <div>
          <p>Rata-rata per hari</p>
          <strong>{avgFmt.format(total / range)}</strong>
          <small>dalam {range} hari terakhir</small>
        </div>
        <div>
          <p>Hari tersibuk</p>
          <strong>{best?.value ? numFmt.format(best.value) : '—'}</strong>
          <small>{best?.value ? new Date(`${best.day}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', timeZone: 'UTC' }) : 'Belum ada data'}</small>
        </div>
        <div>
          <p>Artikel yang dibaca</p>
          <strong>{numFmt.format(top.length)}</strong>
          <small>{top.length >= 10 ? '10 teratas ditampilkan' : 'artikel dengan kunjungan'}</small>
        </div>
      </section>

      <Card title="Kunjungan per hari" icon={<ChartIcon className="dk-card__icon" />}>
        <AreaChart points={views} height={320} />
      </Card>

      <div className="dk-grid dk-grid--lists">
        <Card title="Artikel terpopuler" icon={<FileTextIcon className="dk-card__icon" />}>
          {top.length ? (
            <ol className="dk-rank">
              {top.map((a, i) => (
                <li key={a.id}>
                  <span className="dk-rank__num">{i + 1}</span>
                  <div className="dk-rank__main">
                    <Link href={`/admin/collections/articles/${a.id}`}>{a.title}</Link>
                    <span className="dk-bar" aria-hidden>
                      <span style={{ width: `${Math.max(4, (a.views / topMax) * 100)}%` }} />
                    </span>
                  </div>
                  <span className="dk-rank__val">{fmtCount(a.views)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="dk-empty">Belum ada kunjungan dalam {range} hari terakhir.</p>
          )}
        </Card>
        <Card title="Per kategori" icon={<FolderIcon className="dk-card__icon" />}>
          {cats.length ? (
            <ul className="dk-rank">
              {cats.map((c) => (
                <li key={c.name}>
                  <div className="dk-rank__main">
                    <span>{c.name}</span>
                    <span className="dk-bar dk-bar--alt" aria-hidden>
                      <span style={{ width: `${Math.max(4, (c.views / catTotal) * 100)}%` }} />
                    </span>
                  </div>
                  <span className="dk-rank__val">{Math.round((c.views / catTotal) * 100)}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dk-empty">Belum ada data kategori.</p>
          )}
        </Card>
      </div>

      <Card
        title="Umpan balik pembaca"
        icon={<MessageIcon className="dk-card__icon" />}
        action={answered ? <span className="dk-muted">{Math.round((feedback.yes / answered) * 100)}% menjawab “membantu” dari {answered} jawaban</span> : null}
      >
        {answered ? (
          <div className="dk-grid dk-grid--lists dk-grid--flat">
            <ul className="dk-rank">
              {feedback.rows.slice(0, 8).map((r) => (
                <li key={r.id}>
                  <div className="dk-rank__main">
                    <Link href={`/admin/collections/articles/${r.id}`}>{r.title}</Link>
                    <span className="dk-split" aria-hidden>
                      <span style={{ width: `${(r.yes / (r.yes + r.no)) * 100}%` }} />
                    </span>
                  </div>
                  <span className="dk-rank__val" title="Membantu / kurang">
                    {r.yes}/{r.no}
                  </span>
                </li>
              ))}
            </ul>
            <div>
              <p className="dk-subhead">Alasan “kurang” terbaru</p>
              {feedback.reasons.length ? (
                <ul className="dk-reasons">
                  {feedback.reasons.map((r) => (
                    <li key={r.id}>
                      <p>“{r.reason}”</p>
                      <small>
                        <Link href={`/admin/collections/articles/${r.articleId}`}>{r.article}</Link> · {fmtDateTime(r.at)}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dk-muted">Belum ada alasan tertulis.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="dk-empty">Belum ada jawaban “Apakah artikel ini membantu?” dalam {range} hari terakhir.</p>
        )}
      </Card>
    </AdminPage>
  )
}
