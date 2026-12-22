import { randomBytes } from 'node:crypto'

import type { CollectionConfig } from 'payload'

import { isAdmin, isEditorOrAdmin } from '@/access/roles'

/**
 * Email dari formulir newsletter beranda. Dibuat hanya lewat /api/langganan (validasi + batas laju),
 * jadi pembuatan lewat REST API Payload ditutup. Token dipakai untuk tautan berhenti berlangganan di setiap email.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Pelanggan', plural: 'Pelanggan newsletter' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'source', 'createdAt'],
    group: 'Pengaturan',
    description: 'Alamat email dari formulir "Berlangganan Newsletter". Kirim edisi baru dari menu Newsletter.',
  },
  access: {
    read: isEditorOrAdmin,
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // Token tautan berhenti berlangganan: dibuat sekali, tidak pernah diganti saat dokumen diperbarui.
      ({ data, originalDoc }) => {
        if (!data.token && !originalDoc?.token) data.token = randomBytes(18).toString('base64url')
        return data
      },
    ],
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'aktif',
      options: [
        { value: 'aktif', label: 'Aktif' },
        { value: 'berhenti', label: 'Berhenti berlangganan' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'source', label: 'Dari halaman', type: 'text', admin: { readOnly: true } },
    { name: 'unsubscribedAt', label: 'Berhenti pada', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'token', type: 'text', unique: true, index: true, admin: { hidden: true } },
  ],
  timestamps: true,
}
