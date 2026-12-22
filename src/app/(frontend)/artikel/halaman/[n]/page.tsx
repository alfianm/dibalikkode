import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { ArchiveView } from '@/components/site/ArchiveView'
import { getArticles } from '@/lib/data'

export const revalidate = 600

/** Kosong = tidak dibangun saat build, tapi hasil render pertama disimpan (ISR). */
export const generateStaticParams = async () => []

type Props = { params: Promise<{ n: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params
  return { title: `Semua artikel — halaman ${n}`, alternates: { canonical: `/artikel/halaman/${n}` } }
}

export default async function ArticlesPage({ params }: Props) {
  const { n } = await params
  const page = Number(n)
  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) permanentRedirect('/artikel')
  const res = await getArticles({ page })
  if (page > Math.max(res.totalPages, 1)) notFound()
  return <ArchiveView {...res} />
}
