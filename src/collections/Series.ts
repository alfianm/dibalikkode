import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { CATEGORY_ICONS } from '@/lib/category-icons'

/** Seri / jalur belajar: artikel berurutan yang dibaca dari bagian 1. Urutan diatur di field "Bagian ke-" tiap artikel. */
export const Series: CollectionConfig = {
  slug: 'series',
  labels: { singular: 'Seri', plural: 'Seri belajar' },
  admin: {
    useAsTitle: 'title',
    group: 'Konten',
    defaultColumns: ['title', 'slug', 'order'],
    description: 'Untuk memasukkan artikel ke seri, buka artikelnya lalu isi "Seri" dan "Bagian ke-" di kolom samping.',
  },
  defaultSort: 'order',
  access: { read: () => true, create: isEditorOrAdmin, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', label: 'Judul seri', type: 'text', required: true },
    slugField('title'),
    {
      name: 'description',
      label: 'Deskripsi',
      type: 'textarea',
      admin: { description: 'Untuk siapa seri ini dan apa yang bisa dilakukan setelah menamatkannya.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'icon',
          label: 'Ikon',
          type: 'select',
          defaultValue: 'book',
          options: CATEGORY_ICONS.map(({ value, label }) => ({ value, label })),
        },
        { name: 'order', label: 'Urutan', type: 'number', defaultValue: 10 },
      ],
    },
  ],
}
