import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin, isLoggedIn } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { CATEGORY_ICONS } from '@/lib/category-icons'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategori', plural: 'Kategori' },
  admin: { useAsTitle: 'name', group: 'Konten', defaultColumns: ['name', 'slug', 'showInNav', 'order'] },
  defaultSort: 'order',
  access: { read: () => true, create: isEditorOrAdmin, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', label: 'Nama', type: 'text', required: true },
    slugField('name'),
    {
      name: 'description',
      label: 'Deskripsi',
      type: 'textarea',
      admin: { description: 'Tampil di halaman kategori dan sebagai meta description-nya.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'showInNav', label: 'Tampilkan di navigasi', type: 'checkbox', defaultValue: false },
        { name: 'order', label: 'Urutan', type: 'number', defaultValue: 10 },
      ],
    },
    {
      name: 'icon',
      label: 'Ikon',
      type: 'select',
      defaultValue: 'folder',
      options: CATEGORY_ICONS.map(({ value, label }) => ({ value, label })),
      admin: { description: 'Tampil di deretan kategori beranda dan di sampul pengganti artikel tanpa gambar.' },
    },
  ],
}

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'Tag', plural: 'Tag' },
  admin: { useAsTitle: 'name', group: 'Konten' },
  access: { read: () => true, create: isLoggedIn, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [{ name: 'name', label: 'Nama', type: 'text', required: true }, slugField('name')],
}
