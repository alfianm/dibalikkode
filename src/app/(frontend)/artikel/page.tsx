import type { Metadata } from 'next'

import { ArchiveView } from '@/components/site/ArchiveView'
import { getArticles } from '@/lib/data'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Semua artikel',
  description: 'Arsip lengkap tulisan DibalikKode tentang AI, programming, software, dan cerita di balik teknologi.',
  alternates: { canonical: '/artikel' },
}

export default async function ArticlesIndex() {
  const res = await getArticles({ page: 1 })
  return <ArchiveView {...res} />
}
