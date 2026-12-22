/** Daftar ikon kategori. Nilainya disimpan di database; gambarnya ada di components/site/CategoryIcon.tsx. */
export const CATEGORY_ICONS = [
  { value: 'folder', label: 'Map (umum)' },
  { value: 'code', label: 'Kode' },
  { value: 'cpu', label: 'Chip / AI' },
  { value: 'globe', label: 'Web' },
  { value: 'cloud', label: 'Cloud / DevOps' },
  { value: 'server', label: 'Server / infrastruktur' },
  { value: 'database', label: 'Database' },
  { value: 'terminal', label: 'Terminal' },
  { value: 'layers', label: 'Software / arsitektur' },
  { value: 'wrench', label: 'Tools' },
  { value: 'book', label: 'Tutorial' },
  { value: 'shield', label: 'Keamanan' },
  { value: 'smartphone', label: 'Mobile' },
] as const

export type CategoryIconName = (typeof CATEGORY_ICONS)[number]['value']
