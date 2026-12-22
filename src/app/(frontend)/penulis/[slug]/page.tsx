import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Avatar, Crumbs, Empty, JsonLd } from '@/components/site/Bits'
import { TileGrid } from '@/components/site/TileGrid'
import { getArticles, getAuthorBySlug, getAuthors } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAuthors()).filter((a) => a.slug).map((a) => ({ slug: a.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const author = await getAuthorBySlug(slug)
  if (!author) return { title: 'Penulis tidak ditemukan', robots: { index: false } }
  return {
    title: `${author.name}${author.jobTitle ? ` — ${author.jobTitle}` : ''}`,
    description: author.bio?.slice(0, 160) || `Artikel yang ditulis ${author.name} di DibalikKode.`,
    alternates: { canonical: `/penulis/${author.slug}` },
    openGraph: { type: 'profile' },
  }
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params
  const author = await getAuthorBySlug(slug)
  if (!author) notFound()
  const { docs, totalDocs } = await getArticles({ limit: 60, where: { authors: { contains: author.id } } })
  const url = absoluteUrl(`/penulis/${author.slug}`)

  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url,
          mainEntity: {
            '@type': 'Person',
            '@id': `${url}#person`,
            name: author.name,
            url,
            jobTitle: author.jobTitle || undefined,
            description: author.bio || undefined,
            knowsAbout: author.expertise ?? undefined,
            sameAs: (author.links ?? []).map((l) => l.url),
          },
        }}
      />
      <header className="list-hero">
        <Crumbs items={[{ href: '/', label: 'Beranda' }, { label: 'Penulis' }, { label: author.name }]} />
        <div className="author-hero">
          <Avatar user={author} size={88} />
          <div>
            <h1>{author.name}</h1>
            {author.jobTitle && <p style={{ marginTop: 'var(--space-2)' }}>{author.jobTitle}</p>}
          </div>
        </div>
        {author.bio && <p>{author.bio}</p>}
        {((author.expertise ?? []).length > 0 || (author.links ?? []).length > 0) && (
          <ul className="chips">
            {(author.expertise ?? []).map((e) => (
              <li key={e}>
                <span className="chip">{e}</span>
              </li>
            ))}
            {(author.links ?? []).map((l) => (
              <li key={l.url}>
                <a className="chip" href={l.url} rel="me noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="count tnum">{totalDocs} artikel</p>
      </header>
      <div className="list-body">{docs.length > 0 ? <TileGrid docs={docs} /> : <Empty title="Belum ada artikel terbit" />}</div>
    </div>
  )
}
