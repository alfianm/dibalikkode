import type { Field } from 'payload'

export const slugify = (value: string) =>
  value
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Slug unik yang otomatis diisi dari field sumber bila dikosongkan. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  label: 'Slug URL',
  admin: {
    position: 'sidebar',
    description: 'Dikosongkan = dibuat otomatis dari judul. Mengubah slug artikel terbit akan memutus tautan lama.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data, originalDoc }) => {
        if (typeof value === 'string' && value.length > 0) return slugify(value)
        const source = data?.[from] ?? originalDoc?.[from]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
})
