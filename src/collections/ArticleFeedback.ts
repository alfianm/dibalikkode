import type { CollectionConfig } from 'payload'

import { isAdmin, isEditorOrAdmin } from '@/access/roles'

/** Jawaban "Apakah artikel ini membantu?". Dibuat hanya lewat /api/umpan-balik; tidak menyimpan IP atau identitas. */
export const ArticleFeedback: CollectionConfig = {
  slug: 'article-feedback',
  labels: { singular: 'Umpan balik', plural: 'Umpan balik artikel' },
  admin: {
    useAsTitle: 'reason',
    group: 'Pengaturan',
    defaultColumns: ['article', 'helpful', 'reason', 'createdAt'],
    description: 'Ringkasannya ada di Analytics. Alasan "kurang membantu" adalah bahan revisi artikel.',
  },
  access: { read: isEditorOrAdmin, create: () => false, update: () => false, delete: isAdmin },
  fields: [
    { name: 'article', label: 'Artikel', type: 'relationship', relationTo: 'articles', index: true, admin: { readOnly: true } },
    { name: 'helpful', label: 'Membantu', type: 'checkbox', defaultValue: true, admin: { readOnly: true } },
    { name: 'reason', label: 'Alasan', type: 'textarea', maxLength: 500, admin: { readOnly: true } },
  ],
  timestamps: true,
}
