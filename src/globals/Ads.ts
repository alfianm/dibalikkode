import type { Field, GlobalConfig } from 'payload'

import { isAdmin } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidate'

const isType = (type: string) => (_: unknown, sibling: { type?: string }) => sibling?.type === type

/** Satu slot iklan: kosong, unit AdSense, atau sponsor langsung (gambar/teks + tautan). */
const slot = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'group',
  admin: { description },
  fields: [
    {
      name: 'type',
      label: 'Isi slot',
      type: 'radio',
      defaultValue: 'kosong',
      admin: { layout: 'horizontal' },
      options: [
        { value: 'kosong', label: 'Kosong' },
        { value: 'adsense', label: 'Google AdSense' },
        { value: 'sponsor', label: 'Sponsor langsung' },
      ],
    },
    {
      name: 'adsenseSlot',
      label: 'ID unit iklan',
      type: 'text',
      admin: {
        condition: isType('adsense'),
        placeholder: '1234567890',
        description: 'Angka data-ad-slot dari unit iklan Display responsif di dasbor AdSense.',
      },
      validate: (v: unknown, { siblingData }: { siblingData: { type?: string } }) =>
        siblingData?.type !== 'adsense' || /^\d{6,20}$/.test(String(v ?? '')) || 'Isi dengan angka ID unit iklan.',
    },
    {
      type: 'row',
      admin: { condition: isType('sponsor') },
      fields: [
        { name: 'sponsorName', label: 'Nama sponsor', type: 'text', admin: { width: '40%' } },
        {
          name: 'sponsorUrl',
          label: 'Tautan tujuan',
          type: 'text',
          admin: { width: '60%', placeholder: 'https://' },
          validate: (v: unknown, { siblingData }: { siblingData: { type?: string } }) =>
            siblingData?.type !== 'sponsor' || /^https?:\/\/\S+$/.test(String(v ?? '')) || 'Isi alamat lengkap, diawali https://',
        },
      ],
    },
    {
      name: 'sponsorImage',
      label: 'Gambar',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: isType('sponsor'), description: 'Opsional. Rasio 6:5 (misalnya 600×500) pas di semua slot.' },
    },
    {
      name: 'sponsorText',
      label: 'Teks singkat',
      type: 'textarea',
      maxLength: 140,
      admin: { condition: isType('sponsor'), description: 'Satu kalimat yang menjelaskan tawarannya.' },
    },
  ],
})

export const Ads: GlobalConfig = {
  slug: 'ads',
  label: 'Iklan',
  admin: {
    group: 'Pengaturan',
    description:
      'Iklan hanya tampil di empat slot tetap, selalu berlabel "Iklan", dan tidak pernah melayang, menutupi isi, atau muncul di atas judul artikel.',
  },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'enabled',
      label: 'Tampilkan iklan di situs',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Nonaktif = semua slot disembunyikan. ads.txt tetap tersedia selama ID penayang terisi.' },
    },
    {
      name: 'adsenseClient',
      label: 'ID penayang AdSense',
      type: 'text',
      admin: {
        placeholder: 'ca-pub-1234567890123456',
        description:
          'Dari dasbor AdSense → Akun → Informasi akun. Matikan "Iklan otomatis" di dasbor AdSense agar Google tidak menyisipkan iklan melayang atau layar penuh.',
      },
      validate: (v: unknown) => !v || /^ca-pub-\d{10,20}$/.test(String(v)) || 'Formatnya ca-pub- diikuti angka.',
    },
    {
      name: 'adsTxt',
      label: 'Baris ads.txt tambahan',
      type: 'textarea',
      admin: {
        description: 'Untuk jaringan iklan lain, satu baris per penjual. Baris Google dibuat otomatis dari ID penayang di atas.',
      },
    },
    slot('articleMiddle', 'Tengah artikel', 'Satu iklan di tengah isi, sebelum subjudul. Hanya di artikel yang cukup panjang.'),
    slot('articleEnd', 'Akhir artikel', 'Setelah komentar, sebelum artikel terkait.'),
    slot('homeAside', 'Samping beranda', 'Di kolom samping beranda, di bawah Artikel Populer.'),
    slot('listFeed', 'Daftar artikel', 'Satu kartu di antara artikel ke-6 dan ke-7 pada arsip, kategori, dan tag.'),
  ],
}
