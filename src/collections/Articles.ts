import { APIError, type CollectionConfig } from 'payload'

import { isEditorRequest, ownArticleOrEditor, publishedOrLoggedIn, isLoggedIn, isEditorOrAdmin } from '@/access/roles'
import { articleEditor } from '@/fields/editor'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { readingMinutes } from '@/lib/lexical'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Artikel', plural: 'Artikel' },
  admin: {
    useAsTitle: 'title',
    group: 'Konten',
    defaultColumns: ['title', 'category', '_status', 'publishedAt', 'updatedAt'],
    listSearchableFields: ['title', 'description', 'slug'],
    // Relatif: dibuka di host yang sama dengan admin, jadi cookie login ikut terkirim.
    preview: (doc) => (doc?.slug ? `/pratinjau?slug=${doc.slug}` : null),
  },
  defaultSort: '-publishedAt',
  versions: {
    drafts: { autosave: { interval: 1500 } },
    maxPerDoc: 40,
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: ownArticleOrEditor,
    delete: isEditorOrAdmin,
    readVersions: isLoggedIn,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation, originalDoc }) => {
        const editor = isEditorRequest(req)
        if (req.user && !editor && data._status === 'published' && originalDoc?._status !== 'published') {
          throw new APIError('Penulis belum bisa menerbitkan. Simpan sebagai draf, lalu minta editor meninjau.', 403)
        }
        if (operation === 'create' && req.user && (!data.authors || data.authors.length === 0)) {
          data.authors = [req.user.id]
        }
        if (data._status === 'published' && !data.publishedAt) {
          data.publishedAt = new Date().toISOString()
        }
        if (data.content) data.readingTime = readingMinutes(data.content)
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'title',
      label: 'Judul',
      type: 'text',
      required: true,
      admin: { description: 'Idealnya 50–65 karakter, memuat kata kunci utama, ditulis seperti pertanyaan atau janji yang jelas.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Tulisan',
          fields: [
            {
              name: 'summary',
              label: 'Ringkasan (jawaban singkat)',
              type: 'textarea',
              maxLength: 600,
              admin: {
                description:
                  '2–3 kalimat yang langsung menjawab inti artikel. Tampil di kotak "Ringkasan" paling atas — bagian yang paling sering dikutip mesin pencari dan AI.',
              },
            },
            { name: 'cover', label: 'Gambar sampul', type: 'upload', relationTo: 'media' },
            { name: 'content', label: 'Isi artikel', type: 'richText', editor: articleEditor, required: true },
          ],
        },
        {
          label: 'SEO & GEO',
          fields: [
            {
              name: 'description',
              label: 'Deskripsi singkat',
              type: 'textarea',
              maxLength: 170,
              admin: {
                description: 'Dipakai sebagai meta description dan teks di kartu artikel. 120–160 karakter.',
              },
            },
            {
              name: 'seo',
              label: 'Penimpaan SEO',
              type: 'group',
              admin: { description: 'Kosongkan bila sama dengan judul/deskripsi.' },
              fields: [
                { name: 'metaTitle', label: 'Judul SEO', type: 'text', maxLength: 70 },
                { name: 'ogImage', label: 'Gambar media sosial', type: 'upload', relationTo: 'media' },
                { name: 'canonicalUrl', label: 'Canonical URL (bila tulisan ini terbit di tempat lain dulu)', type: 'text' },
                { name: 'noindex', label: 'Sembunyikan dari mesin pencari', type: 'checkbox', defaultValue: false },
              ],
            },
            {
              name: 'sources',
              label: 'Sumber & rujukan',
              type: 'array',
              admin: {
                description: 'Dokumentasi, paper, atau rilis yang dirujuk. Tampil di akhir artikel; menaikkan kepercayaan pembaca dan AI.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', label: 'Judul', type: 'text', required: true, admin: { width: '50%' } },
                    { name: 'publisher', label: 'Penerbit', type: 'text', admin: { width: '20%' } },
                    { name: 'url', label: 'URL', type: 'text', required: true, admin: { width: '30%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Riwayat revisi',
          fields: [
            {
              name: 'revisions',
              label: 'Catatan revisi publik',
              type: 'array',
              admin: {
                description:
                  'Tampil di akhir artikel seperti git log. Isi saat ada perubahan berarti: data diperbarui, koreksi, versi tool baru.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'date', label: 'Tanggal', type: 'date', required: true, admin: { width: '30%' } },
                    { name: 'note', label: 'Apa yang berubah', type: 'text', required: true, admin: { width: '70%' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'publishedAt',
      label: 'Tanggal terbit',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm' },
        description: 'Tanggal di masa depan = terjadwal. Artikel muncul otomatis setelah waktunya lewat.',
      },
    },
    {
      name: 'category',
      label: 'Kategori',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      label: 'Tag',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'authors',
      label: 'Penulis',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'level',
      label: 'Level kesulitan',
      type: 'select',
      options: [
        { value: 'pemula', label: 'Pemula — tanpa prasyarat' },
        { value: 'menengah', label: 'Menengah — sudah pernah memakai' },
        { value: 'lanjut', label: 'Lanjut — untuk yang mendalami' },
      ],
      admin: { position: 'sidebar', description: 'Tampil di kartu & artikel, dan bisa dipakai menyaring arsip.' },
    },
    {
      name: 'series',
      label: 'Seri',
      type: 'relationship',
      relationTo: 'series',
      admin: { position: 'sidebar', description: 'Opsional: masukkan artikel ke seri belajar.' },
    },
    {
      name: 'seriesOrder',
      label: 'Bagian ke-',
      type: 'number',
      min: 1,
      admin: { position: 'sidebar', condition: (data) => Boolean(data?.series) },
    },
    {
      name: 'featured',
      label: 'Jadikan sorotan beranda',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Sorotan terbaru tampil sebagai artikel utama di antara kurung kode.' },
    },
    {
      name: 'readingTime',
      label: 'Waktu baca (menit)',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
