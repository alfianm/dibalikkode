import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin, isAdminField } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange } from '@/hooks/revalidate'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Penulis', plural: 'Penulis & Pengguna' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'jobTitle'],
    group: 'Pengaturan',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 8,
  },
  access: {
    // API publik tidak membuka data pengguna (email, peran). Frontend membaca profil penulis
    // lewat Local API di server dan hanya memilih field publik (lihat lib/data.ts).
    read: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    update: ({ req, id }) => hasRole(req.user, 'admin') || req.user?.id === id,
    admin: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      // Pengguna pertama (layar "buat pengguna pertama" di database kosong) harus admin,
      // karena field peran hanya bisa diisi admin dan default-nya penulis.
      async ({ data, req, operation }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
  },
  fields: [
    { name: 'name', label: 'Nama tampil', type: 'text', required: true },
    slugField('name'),
    {
      name: 'role',
      label: 'Peran',
      type: 'select',
      required: true,
      defaultValue: 'penulis',
      saveToJWT: true,
      access: { update: isAdminField, create: isAdminField },
      options: [
        { value: 'admin', label: 'Admin — semua akses' },
        { value: 'editor', label: 'Editor — menerbitkan & menyunting semua artikel' },
        { value: 'penulis', label: 'Penulis — menulis draf artikelnya sendiri' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'avatar',
      label: 'Foto profil',
      type: 'upload',
      relationTo: 'media',
      admin: { position: 'sidebar' },
    },
    {
      name: 'jobTitle',
      label: 'Jabatan / keahlian singkat',
      type: 'text',
      admin: { placeholder: 'Backend engineer, menulis tentang infrastruktur' },
    },
    {
      name: 'bio',
      label: 'Bio',
      type: 'textarea',
      admin: {
        description:
          'Tampil di halaman penulis dan akhir artikel. Tulis pengalaman nyata — mesin pencari dan AI menilai kredibilitas dari sini.',
      },
    },
    {
      name: 'expertise',
      label: 'Topik keahlian',
      type: 'text',
      hasMany: true,
      admin: { description: 'Dipakai sebagai knowsAbout di data terstruktur.' },
    },
    {
      name: 'links',
      label: 'Profil di tempat lain',
      type: 'array',
      admin: { description: 'GitHub, LinkedIn, situs pribadi. Dipakai sebagai sameAs.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { width: '35%' } },
            { name: 'url', type: 'text', required: true, admin: { width: '65%' } },
          ],
        },
      ],
    },
  ],
}
