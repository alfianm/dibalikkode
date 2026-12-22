import type { Block } from 'payload'

export const CODE_LANGUAGES = [
  ['bash', 'Bash / Shell'],
  ['ts', 'TypeScript'],
  ['tsx', 'TSX'],
  ['js', 'JavaScript'],
  ['python', 'Python'],
  ['go', 'Go'],
  ['rust', 'Rust'],
  ['php', 'PHP'],
  ['java', 'Java'],
  ['sql', 'SQL'],
  ['json', 'JSON'],
  ['yaml', 'YAML'],
  ['dockerfile', 'Dockerfile'],
  ['html', 'HTML'],
  ['css', 'CSS'],
  ['diff', 'Diff'],
  ['text', 'Teks biasa'],
] as const

export const CodeBlock: Block = {
  slug: 'code',
  labels: { singular: 'Blok kode', plural: 'Blok kode' },
  interfaceName: 'CodeBlock',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'language',
          label: 'Bahasa',
          type: 'select',
          defaultValue: 'ts',
          options: CODE_LANGUAGES.map(([value, label]) => ({ value, label })),
          admin: { width: '40%' },
        },
        {
          name: 'filename',
          label: 'Nama file (opsional)',
          type: 'text',
          admin: { width: '60%', placeholder: 'src/app/page.tsx' },
        },
      ],
    },
    { name: 'code', label: 'Kode', type: 'code', required: true },
  ],
}

export const CalloutBlock: Block = {
  slug: 'callout',
  labels: { singular: 'Callout', plural: 'Callout' },
  interfaceName: 'CalloutBlock',
  fields: [
    {
      name: 'tone',
      label: 'Jenis',
      type: 'select',
      defaultValue: 'info',
      options: [
        { value: 'info', label: 'Info' },
        { value: 'catatan', label: 'Catatan' },
        { value: 'peringatan', label: 'Peringatan' },
      ],
    },
    { name: 'title', label: 'Judul (opsional)', type: 'text' },
    { name: 'body', label: 'Isi', type: 'textarea', required: true },
  ],
}

/** FAQ juga dipancarkan sebagai JSON-LD FAQPage, jadi jawabannya ditulis lengkap tanpa format. */
export const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQ' },
  interfaceName: 'FaqBlock',
  fields: [
    { name: 'heading', label: 'Judul bagian', type: 'text', defaultValue: 'Pertanyaan yang sering diajukan' },
    {
      name: 'items',
      label: 'Pertanyaan',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'question', label: 'Pertanyaan', type: 'text', required: true },
        { name: 'answer', label: 'Jawaban', type: 'textarea', required: true },
      ],
    },
  ],
}

export const contentBlocks = [CodeBlock, CalloutBlock, FaqBlock]
