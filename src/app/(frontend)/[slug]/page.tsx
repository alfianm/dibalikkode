import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/article/RichText'
import { Crumbs } from '@/components/site/Bits'
import { getPageBySlug, getPages } from '@/lib/data'

import '../article.css'

export const revalidate = 600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPages()).filter((p) => p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) return { title: 'Halaman tidak ditemukan', robots: { index: false } }
  return { title: page.title, description: page.description ?? undefined, alternates: { canonical: `/${page.slug}` } }
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const page = await getPageBySlug(slug, isEnabled)
  if (!page) notFound()

  return (
    <div className="wrap">
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: page.title }]} />
        <h1>{page.title}</h1>
        {page.description && <p>{page.description}</p>}
      </header>
      <div className="list-body" style={{ maxWidth: 'var(--article-max-width)' }}>
        <RichText data={page.content} />
      </div>
    </div>
  )
}
