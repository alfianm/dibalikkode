import type { CollectionConfig } from 'payload'

import { isAdmin, isEditorOrAdmin } from '@/access/roles'

/** Arsip edisi newsletter yang sudah dikirim (dibuat dari Ruang Redaksi → Newsletter atau pengiriman otomatis mingguan). */
export const NewsletterIssues: CollectionConfig = {
  slug: 'newsletter-issues',
  labels: { singular: 'Edisi newsletter', plural: 'Edisi newsletter' },
  admin: { useAsTitle: 'subject', group: 'Pengaturan', defaultColumns: ['subject', 'sentAt', 'sentCount', 'failedCount'], hidden: true },
  defaultSort: '-sentAt',
  access: { read: isEditorOrAdmin, create: isEditorOrAdmin, update: () => false, delete: isAdmin },
  fields: [
    { name: 'subject', label: 'Subjek', type: 'text', required: true },
    { name: 'intro', label: 'Pengantar', type: 'textarea' },
    { name: 'articles', label: 'Artikel', type: 'relationship', relationTo: 'articles', hasMany: true },
    { name: 'automatic', label: 'Otomatis', type: 'checkbox', defaultValue: false },
    { name: 'sentAt', label: 'Dikirim', type: 'date' },
    { name: 'sentCount', label: 'Terkirim', type: 'number', defaultValue: 0 },
    { name: 'failedCount', label: 'Gagal', type: 'number', defaultValue: 0 },
  ],
}
