/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'

import { CategoryIcon } from '@/components/site/CategoryIcon'
import type { Activity, ArticleStatus, getRecentArticles } from '@/lib/admin-data'

import { ActivityIcon } from './ActivityIcon'
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, EyeIcon, MessageIcon } from './AdminIcons'
import { ArticleMenu } from './ArticleMenu'
import { Sparkline } from './charts/Sparkline'
import { timeAgo } from './timeAgo'

const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })
const dateTime = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

export const fmtCount = (n: number) => compact.format(n)
/** 5 Nov 2026, 14.31 (WIB) */
export const fmtDateTime = (iso: string) => {
  const p = Object.fromEntries(dateTime.formatToParts(new Date(iso)).map((x) => [x.type, x.value]))
  return `${p.day} ${p.month.replace('.', '')} ${p.year}, ${p.hour}.${p.minute}`
}

export const untitled = (title?: string | null) => title?.trim() || '(Tanpa judul)'

export type Tone = 'blue' | 'green' | 'purple' | 'orange'

/** Kartu KPI: angka besar, pembanding, dan garis tren. */
export function KpiCard({
  tone,
  icon,
  value,
  label,
  trend,
  series,
}: {
  tone: Tone
  icon: React.ReactNode
  value: string
  label: string
  trend: { dir: 'up' | 'down' | 'flat'; text: React.ReactNode }
  series?: number[]
}) {
  return (
    <article className={`dk-kpi dk-kpi--${tone}`}>
      <span className="dk-kpi__icon" aria-hidden>
        {icon}
      </span>
      <div className="dk-kpi__body">
        <p className="dk-kpi__value">{value}</p>
        {series && series.some((v) => v > 0) && <Sparkline values={series} className="dk-kpi__spark" />}
        <p className="dk-kpi__label">{label}</p>
        <p className={`dk-kpi__trend dk-kpi__trend--${trend.dir}`}>
          {trend.dir === 'up' && <ArrowUpIcon />}
          {trend.dir === 'down' && <ArrowDownIcon />}
          <span>{trend.text}</span>
        </p>
      </div>
    </article>
  )
}

export function Card({
  title,
  icon,
  action,
  children,
  className,
}: {
  title: string
  icon?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={`dk-card ${className ?? ''}`}>
      <header className="dk-card__head">
        <h2>
          {icon}
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  )
}

export function SeeAll({ href, label = 'Lihat semua' }: { href: string; label?: string }) {
  return (
    <Link className="dk-link" href={href}>
      {label} <ArrowRightIcon />
    </Link>
  )
}

const STATUS_LABEL: Record<ArticleStatus, string> = { terbit: 'Terbit', draf: 'Draf', terjadwal: 'Terjadwal', diubah: 'Terbit · ada draf' }

export function StatusPill({ status }: { status: ArticleStatus }) {
  return <span className={`dk-pill dk-pill--${status}`}>{STATUS_LABEL[status]}</span>
}

export function RecentArticles({ articles }: { articles: Awaited<ReturnType<typeof getRecentArticles>> }) {
  if (!articles.length) {
    return (
      <div className="dk-empty">
        <p>Belum ada artikel.</p>
        <Link className="dk-btn" href="/admin/collections/articles/create">
          Tulis artikel pertama
        </Link>
      </div>
    )
  }
  return (
    <ul className="dk-articles">
      {articles.map((a) => (
        <li key={a.id} className="dk-articles__row">
          <div className="dk-articles__thumb">
            {a.cover?.url ? (
              <img src={a.cover.sizes?.card?.url || a.cover.url} alt="" width={120} height={75} loading="lazy" />
            ) : (
              <span className="dk-articles__fallback" aria-hidden>
                <CategoryIcon icon={a.category?.icon} />
              </span>
            )}
          </div>
          <div className="dk-articles__main">
            <h3>
              <Link href={`/admin/collections/articles/${a.id}`} className={a.title?.trim() ? undefined : 'dk-untitled'}>
                {untitled(a.title)}
              </Link>
            </h3>
            <p>
              {a.category?.name ?? 'Tanpa kategori'} · {fmtDateTime(a.status === 'draf' ? a.updatedAt : (a.publishedAt ?? a.updatedAt))}
            </p>
          </div>
          <StatusPill status={a.status} />
          <span className="dk-articles__stat" title="Kunjungan">
            <EyeIcon /> {fmtCount(a.views)}
          </span>
          <span className="dk-articles__stat" title="Komentar">
            {a.comments != null ? (
              <>
                <MessageIcon /> {fmtCount(a.comments)}
              </>
            ) : null}
          </span>
          <ArticleMenu id={a.id} slug={a.slug} status={a.status} title={untitled(a.title)} />
        </li>
      ))}
    </ul>
  )
}

export function ActivityList({ items }: { items: Activity[] }) {
  if (!items.length) return <p className="dk-empty">Belum ada aktivitas.</p>
  return (
    <ol className="dk-timeline">
      {items.map((it) => (
        <li key={it.id}>
          <ActivityIcon kind={it.kind} />
          <div>
            <Link href={it.href}>{it.title}</Link>
            {it.detail.trim() ? <p>“{it.detail}”</p> : <p className="dk-untitled">(Tanpa judul)</p>}
            <small>
              <time dateTime={it.at} title={fmtDateTime(it.at)}>
                {timeAgo(it.at)}
              </time>
            </small>
          </div>
        </li>
      ))}
    </ol>
  )
}
