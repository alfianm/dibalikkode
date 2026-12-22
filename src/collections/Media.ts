import type { CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media', plural: 'Media' },
  admin: { group: 'Konten', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      name: 'alt',
      label: 'Teks alternatif',
      type: 'text',
      required: true,
      admin: { description: 'Jelaskan isi gambar untuk pembaca layar dan mesin pencari.' },
    },
    { name: 'caption', label: 'Keterangan', type: 'text' },
    { name: 'credit', label: 'Kredit / sumber', type: 'text' },
  ],
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/*'],
    // Simpan versi webp; next/image tetap menyajikan AVIF/WebP sesuai browser.
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: 'card', width: 800, height: 500, position: 'centre' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    adminThumbnail: 'card',
    focalPoint: true,
  },
}
