import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access/roles'

/**
 * Hitungan kunjungan artikel per hari. Ditulis hanya oleh /api/kunjungan lewat SQL upsert (atomik),
 * dibaca agregatnya untuk "x dibaca" dan Artikel Populer otomatis. Tidak menyimpan IP atau data pengunjung.
 */
export const ArticleViews: CollectionConfig = {
  slug: 'article-views',
  labels: { singular: 'Kunjungan', plural: 'Kunjungan artikel' },
  admin: { hidden: true },
  access: { read: isAdmin, create: () => false, update: () => false, delete: isAdmin },
  timestamps: false,
  indexes: [{ fields: ['article', 'day'], unique: true }],
  fields: [
    { name: 'article', type: 'relationship', relationTo: 'articles', index: true },
    { name: 'day', type: 'text', required: true, index: true },
    { name: 'views', type: 'number', required: true, defaultValue: 0 },
  ],
}
