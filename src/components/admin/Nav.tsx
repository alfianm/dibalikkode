import type { Payload, SanitizedPermissions, VisibleEntities } from 'payload'

import type { User } from '@/payload-types'

import { NavShell, type NavGroup } from './NavShell'
import { avatarUrl } from './UserAvatar'

const ROLE_LABEL: Record<string, string> = { admin: 'Administrator', editor: 'Editor', penulis: 'Penulis' }

/** Sidebar Ruang Redaksi. Menu koleksi hanya muncul bila peran pengguna boleh melihatnya. */
export async function Nav({
  payload,
  user,
  visibleEntities,
}: {
  payload: Payload
  user?: User | null
  permissions?: SanitizedPermissions
  visibleEntities?: VisibleEntities
}) {
  const can = (slug: string) => Boolean(visibleEntities?.collections.includes(slug as never))
  const canGlobal = (slug: string) => Boolean(visibleEntities?.globals.includes(slug as never))
  const c = (slug: string, label: string, icon: string) => (can(slug) ? [{ href: `/admin/collections/${slug}`, label, icon }] : [])

  const groups: NavGroup[] = [
    { items: [{ href: '/admin', label: 'Dashboard', icon: 'home', exact: true }] },
    {
      label: 'Konten',
      items: [
        ...c('articles', 'Artikel', 'artikel'),
        ...c('series', 'Seri belajar', 'seri'),
        ...c('categories', 'Kategori', 'kategori'),
        ...c('tags', 'Tag', 'tag'),
        ...c('terms', 'Glosarium', 'glosarium'),
        ...c('snippets', 'Snippet harian', 'snippet'),
        ...c('pages', 'Halaman', 'halaman'),
        ...c('media', 'Media', 'media'),
      ],
    },
    {
      label: 'Audiens',
      items: [
        { href: '/admin/komentar', label: 'Komentar', icon: 'komentar' },
        ...(can('subscribers') ? [{ href: '/admin/newsletter', label: 'Newsletter', icon: 'newsletter' }] : []),
        ...c('users', 'Pengguna', 'pengguna'),
      ],
    },
    {
      label: 'Wawasan',
      items: [
        { href: '/admin/analytics', label: 'Analytics', icon: 'analytics' },
        { href: '/admin/seo', label: 'Optimasi SEO', icon: 'seo' },
        { href: '/admin/laporan', label: 'Laporan', icon: 'laporan' },
      ],
    },
    {
      items: [
        ...(canGlobal('ads') ? [{ href: '/admin/globals/ads', label: 'Iklan', icon: 'iklan' }] : []),
        ...(canGlobal('site-settings') ? [{ href: '/admin/globals/site-settings', label: 'Pengaturan', icon: 'pengaturan' }] : []),
      ],
    },
  ].filter((g) => g.items.length > 0)

  return (
    <NavShell
      groups={groups}
      user={{
        name: user?.name ?? 'Pengguna',
        role: ROLE_LABEL[user?.role ?? ''] ?? user?.role ?? '',
        avatar: await avatarUrl(payload, user),
      }}
    />
  )
}
