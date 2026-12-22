import Image from 'next/image'
import Link from 'next/link'

import { mediaUrl } from '@/lib/site'
import type { Category, Media, User } from '@/payload-types'

export const asCategory = (c: unknown) => (c && typeof c === 'object' ? (c as Category) : null)
export const asMedia = (m: unknown) => (m && typeof m === 'object' ? (m as Media) : null)
export const asUsers = (u: unknown) =>
  Array.isArray(u) ? (u.filter((x) => x && typeof x === 'object') as User[]) : []

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify + escape "<" mencegah penutupan tag script dari konten.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function Avatar({ user, size = 36 }: { user: Pick<User, 'name' | 'avatar'>; size?: number }) {
  const img = asMedia(user.avatar)
  if (img?.url) {
    return (
      <Image
        className="avatar"
        src={mediaUrl(img.sizes?.card?.url || img.url)}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    )
  }
  const initials = (user.name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <span className="avatar avatar--initial" style={{ width: size, height: size }} aria-hidden>
      {initials}
    </span>
  )
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        {items.map((it, i) => (
          <li key={i}>{it.href ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
        ))}
      </ol>
    </nav>
  )
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children}
    </div>
  )
}

export function Pager({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null
  return (
    <nav className="pager" aria-label="Halaman">
      {page > 1 ? (
        <Link className="btn btn--ghost" href={hrefFor(page - 1)} rel="prev">
          Lebih baru
        </Link>
      ) : (
        <span />
      )}
      <span className="tnum">
        Halaman {page} dari {totalPages}
      </span>
      {page < totalPages ? (
        <Link className="btn btn--ghost" href={hrefFor(page + 1)} rel="next">
          Lebih lama
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
