import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin, isLoggedIn } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

/**
 * Glosarium: istilah teknis yang otomatis diberi penjelasan singkat saat muncul di artikel,
 * plus halaman /istilah/<slug> sendiri (data terstruktur DefinedTerm).
 */
export const Terms: CollectionConfig = {
  slug: 'terms',
  labels: { singular: 'Istilah', plural: 'Glosarium' },
  admin: {
    useAsTitle: 'term',
    group: 'Konten',
    defaultColumns: ['term', 'slug', 'updatedAt'],
    description: 'Kemunculan pertama istilah (atau sinonimnya) di setiap artikel otomatis diberi garis titik-titik dan penjelasan singkat.',
  },
  defaultSort: 'term',
  access: { read: () => true, create: isLoggedIn, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'term', label: 'Istilah', type: 'text', required: true, unique: true },
    slugField('term'),
    {
      name: 'aliases',
      label: 'Sinonim / bentuk lain',
      type: 'text',
      hasMany: true,
      admin: { description: 'Ikut dikenali di artikel. Contoh untuk "Index": indeks, index database.' },
    },
    {
      name: 'short',
      label: 'Penjelasan singkat',
      type: 'textarea',
      required: true,
      maxLength: 240,
      admin: { description: 'Satu-dua kalimat untuk tooltip di artikel (maks. 240 karakter). Tulis untuk pembaca pemula.' },
    },
    { name: 'body', label: 'Penjelasan lengkap', type: 'richText', admin: { description: 'Opsional: tampil di halaman istilah.' } },
    {
      name: 'related',
      label: 'Artikel yang membahas',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
  ],
}
