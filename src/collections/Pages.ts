import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin, publishedOrLoggedIn } from '@/access/roles'
import { articleEditor } from '@/fields/editor'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const RESERVED_SLUGS = ['artikel', 'kategori', 'tag', 'penulis', 'cari', 'admin', 'api', 'rss.xml', 'llms.txt', 'llms-full.txt', 'sitemap.xml', 'robots.txt', 'pratinjau', 'md', 'segarkan', 'langganan', 'seri', 'kunjungan', 'istilah', 'tersimpan', 'umpan-balik']

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Halaman', plural: 'Halaman' },
  admin: {
    useAsTitle: 'title',
    group: 'Konten',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    preview: (doc) => (doc?.slug ? `/pratinjau?koleksi=pages&slug=${doc.slug}` : null),
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrLoggedIn,
    create: isEditorOrAdmin,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', label: 'Judul', type: 'text', required: true },
    {
      ...slugField('title'),
      validate: (value: unknown) =>
        typeof value === 'string' && RESERVED_SLUGS.includes(value)
          ? `Slug "${value}" sudah dipakai rute situs.`
          : true,
    } as any,
    { name: 'description', label: 'Deskripsi (meta)', type: 'textarea', maxLength: 170 },
    { name: 'content', label: 'Isi', type: 'richText', editor: articleEditor },
  ],
}
