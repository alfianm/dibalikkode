import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin, isLoggedIn } from '@/access/roles'
import { CODE_LANGUAGES } from '@/blocks'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

/** Potongan kode singkat untuk kartu "Snippet hari ini" di beranda; berganti otomatis setiap hari. */
export const Snippets: CollectionConfig = {
  slug: 'snippets',
  labels: { singular: 'Snippet', plural: 'Snippet harian' },
  admin: {
    useAsTitle: 'title',
    group: 'Konten',
    defaultColumns: ['title', 'language', 'updatedAt'],
    description: 'Beranda menampilkan satu snippet per hari, bergiliran sesuai urutan dibuat. Pendek saja: 3–12 baris.',
  },
  access: { read: () => true, create: isLoggedIn, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', label: 'Judul', type: 'text', required: true, admin: { placeholder: 'Cari proses yang memakai port tertentu' } },
    {
      name: 'language',
      label: 'Bahasa',
      type: 'select',
      defaultValue: 'bash',
      options: CODE_LANGUAGES.map(([value, label]) => ({ value, label })),
    },
    { name: 'code', label: 'Kode', type: 'code', required: true, admin: { language: 'shell' } },
    { name: 'note', label: 'Penjelasan singkat', type: 'textarea', admin: { description: 'Satu-dua kalimat: kapan dipakai dan apa yang perlu diwaspadai.' } },
    {
      name: 'article',
      label: 'Artikel terkait',
      type: 'relationship',
      relationTo: 'articles',
      admin: { description: 'Opsional: tautan "Baca pembahasannya".' },
    },
  ],
}
