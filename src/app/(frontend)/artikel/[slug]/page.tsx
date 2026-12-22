import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AdSlot } from '@/components/ads/AdSlot'
import { Comments } from '@/components/article/Comments'
import { RichText } from '@/components/article/RichText'
import { Toc } from '@/components/article/Toc'
import { ViewBeacon } from '@/components/article/ViewBeacon'
import { Feedback } from '@/components/reader/Feedback'
import { ReadTracker } from '@/components/reader/ReadTracker'
import { SaveButton } from '@/components/reader/SaveButton'
import { SeriesBox, SeriesPager } from '@/components/series/SeriesNav'
import { asCategory, asMedia, asUsers, Avatar, Crumbs, JsonLd } from '@/components/site/Bits'
import { BracketMark, ChevronDownIcon } from '@/components/site/Icons'
import { MetaIcons } from '@/components/site/MetaIcons'
import { TileGrid } from '@/components/site/TileGrid'
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getCommentCount,
  getGiscus,
  getRelated,
  getSeriesById,
  getTerms,
  getViewTotals,
  levelLabel,
} from '@/lib/data'
import { extractFaq, extractHeadings, plainText } from '@/lib/lexical'
import { SITE_URL, absoluteUrl, formatDate, isoDate, mediaUrl } from '@/lib/site'
import type { Tag } from '@/payload-types'

import '../../article.css'

export const revalidate = 600
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slugs = await getAllArticleSlugs()
  return slugs.filter((a) => a.slug).map((a) => ({ slug: a.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const article = await getArticleBySlug(slug, isEnabled)
  if (!article) return { title: 'Artikel tidak ditemukan', robots: { index: false } }

  const title = article.seo?.metaTitle || article.title
  const description = article.description || article.summary || undefined
  const ogImage = asMedia(article.seo?.ogImage) ?? null
  const cat = asCategory(article.category)
  const tags = (article.tags ?? []).filter((t): t is Tag => typeof t === 'object').map((t) => t.name)
  const url = `/artikel/${article.slug}`

  return {
    title,
    description,
    alternates: {
      canonical: article.seo?.canonicalUrl || url,
      types: { 'text/markdown': `${url}.md` },
    },
    robots: article.seo?.noindex ? { index: false, follow: true } : undefined,
    authors: asUsers(article.authors).map((a) => ({ name: a.name, url: `/penulis/${a.slug}` })),
    keywords: tags,
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      section: cat?.name,
      tags,
      authors: asUsers(article.authors).map((a) => absoluteUrl(`/penulis/${a.slug}`)),
      images: [
        ogImage?.url
          ? { url: ogImage.sizes?.og?.url || ogImage.url, width: 1200, height: 630, alt: ogImage.alt }
          : { url: `${url}/og`, width: 1200, height: 630, alt: article.title },
      ],
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const { isEnabled: isDraft } = await draftMode()
  const article = await getArticleBySlug(slug, isDraft)
  if (!article) notFound()

  const seriesId = typeof article.series === 'object' ? article.series?.id : article.series
  const [related, giscus, comments, views, series, terms] = await Promise.all([
    getRelated(article),
    getGiscus(),
    getCommentCount(article.slug ?? ''),
    getViewTotals([article.id]),
    seriesId ? getSeriesById(seriesId) : null,
    getTerms(),
  ])
  const inSeries = series && series.parts.some((p) => p.id === article.id) ? series : null
  const cat = asCategory(article.category)
  const cover = asMedia(article.cover)
  const authors = asUsers(article.authors)
  const tags = (article.tags ?? []).filter((t): t is Tag => typeof t === 'object')
  const headings = extractHeadings(article.content as any)
  const faq = extractFaq(article.content as any)
  const revisions = [...(article.revisions ?? [])].sort((a, b) => b.date.localeCompare(a.date))
  const lastRevision = revisions[0]?.date
  const url = absoluteUrl(`/artikel/${article.slug}`)

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#artikel`,
        headline: article.title,
        description: article.description || article.summary,
        abstract: article.summary || undefined,
        url,
        mainEntityOfPage: url,
        inLanguage: 'id-ID',
        datePublished: article.publishedAt,
        dateModified: lastRevision && lastRevision > (article.publishedAt ?? '') ? lastRevision : article.updatedAt,
        image: cover?.url ? absoluteUrl(cover.url) : absoluteUrl(`/artikel/${article.slug}/og`),
        articleSection: cat?.name,
        keywords: tags.map((t) => t.name).join(', ') || undefined,
        wordCount: plainText(article.content as any).split(/\s+/).filter(Boolean).length,
        timeRequired: `PT${article.readingTime ?? 1}M`,
        isAccessibleForFree: true,
        author: authors.map((a) => ({
          '@type': 'Person',
          name: a.name,
          url: absoluteUrl(`/penulis/${a.slug}`),
          jobTitle: a.jobTitle || undefined,
          sameAs: (a.links ?? []).map((l) => l.url),
        })),
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: inSeries
          ? [{ '@id': `${SITE_URL}/#website` }, { '@type': 'CreativeWorkSeries', name: inSeries.title, url: absoluteUrl(`/seri/${inSeries.slug}`) }]
          : { '@id': `${SITE_URL}/#website` },
        citation: (article.sources ?? []).map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: s.publisher || undefined })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: SITE_URL },
          ...(cat ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: absoluteUrl(`/kategori/${cat.slug}`) }] : []),
          { '@type': 'ListItem', position: cat ? 3 : 2, name: article.title, item: url },
        ],
      },
      ...(faq.length
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faq.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ]
        : []),
    ],
  }

  return (
    <article>
      {isDraft && (
        <div className="draft-banner" role="status">
          Mode pratinjau — kamu melihat versi draf. <a href="/pratinjau/keluar">Keluar dari pratinjau</a>
        </div>
      )}
      <div className="read-progress" aria-hidden />
      <JsonLd data={ld} />

      {!isDraft && article.slug && <ViewBeacon slug={article.slug} />}
      {!isDraft && article.slug && <ReadTracker slug={article.slug} title={article.title} cat={cat?.name} />}

      <div className="wrap">
        <header className={`post-hero${cover?.url ? '' : ' post-hero--solo'}`}>
          <div className="post-hero__text">
            <Crumbs items={[{ href: '/', label: 'Beranda' }, ...(cat ? [{ href: `/kategori/${cat.slug}`, label: cat.name }] : []), { label: article.title }]} />
            {cat && (
              <Link className="badge" href={`/kategori/${cat.slug}`}>
                {cat.name}
              </Link>
            )}
            <h1>{article.title}</h1>
            {article.description && <p className="post-hero__deck">{article.description}</p>}
            <div className="byline">
              {authors.length > 0 && (
                <div className="byline__authors">
                  <div className="byline__avatars">
                    {authors.map((a) => (
                      <Avatar key={a.id} user={a} size={40} />
                    ))}
                  </div>
                  <div className="byline__names">
                    {authors.map((a, i) => (
                      <span key={a.id}>
                        {i > 0 && ' & '}
                        <Link href={`/penulis/${a.slug}`} rel="author">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                    {lastRevision ? (
                      <small>
                        Diperbarui <time dateTime={isoDate(lastRevision)}>{formatDate(lastRevision)}</time>
                      </small>
                    ) : (
                      authors.length === 1 && authors[0].jobTitle && <small>{authors[0].jobTitle}</small>
                    )}
                  </div>
                </div>
              )}
              <MetaIcons
                date={article.publishedAt}
                minutes={article.readingTime}
                views={views.get(article.id)}
                comments={giscus ? comments : null}
                commentsHref="#komentar"
                level={levelLabel(article.level)}
              />
            </div>
            {article.slug && (
              <SaveButton
                item={{ slug: article.slug, title: article.title, cat: cat?.name, minutes: article.readingTime ?? undefined, description: article.description ?? undefined }}
              />
            )}
          </div>
          {cover?.url && (
            <figure className="post-hero__media">
              <Image
                src={mediaUrl(cover.url)}
                alt={cover.alt}
                width={cover.width ?? 1600}
                height={cover.height ?? 900}
                sizes="(max-width: 900px) 100vw, 520px"
                priority
              />
              {(cover.caption || cover.credit) && (
                <figcaption>
                  {cover.caption}
                  {cover.caption && cover.credit ? ' — ' : ''}
                  {cover.credit}
                </figcaption>
              )}
            </figure>
          )}
        </header>

        <div className="post-grid">
          <div>
            {headings.length > 2 && (
              <details className="toc-mobile">
                <summary>
                  Daftar isi <ChevronDownIcon />
                </summary>
                <Toc headings={headings} idPrefix="toc-m" />
              </details>
            )}

            {inSeries && <SeriesBox series={inSeries} currentId={article.id} />}

            {article.summary && (
              <section className="tldr" aria-labelledby="ringkasan">
                <BracketMark className="tldr__mark" />
                <h2 id="ringkasan">Ringkasan</h2>
                <p>{article.summary}</p>
              </section>
            )}

            <RichText data={article.content} terms={terms} inject={isDraft ? undefined : <AdSlot place="articleMiddle" />} />

            {inSeries && <SeriesPager series={inSeries} currentId={article.id} />}

            {!isDraft && article.slug && <Feedback slug={article.slug} />}

            <div className="post-end">
              {(article.sources ?? []).length > 0 && (
                <section aria-labelledby="sumber">
                  <h2 className="end-title" id="sumber">
                    Sumber & rujukan
                  </h2>
                  <ol className="sources">
                    {article.sources!.map((s) => (
                      <li key={s.id ?? s.url}>
                        <a href={s.url} rel="noopener">
                          {s.title}
                        </a>
                        {s.publisher && <small> — {s.publisher}</small>}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <section aria-labelledby="riwayat">
                <h2 className="end-title" id="riwayat">
                  Riwayat revisi
                </h2>
                <ol className="gitlog">
                  {revisions.map((r) => (
                    <li key={r.id ?? r.date}>
                      <time dateTime={isoDate(r.date)}>{formatDate(r.date)}</time>
                      <span>{r.note}</span>
                    </li>
                  ))}
                  <li>
                    <time dateTime={article.publishedAt ?? undefined}>{formatDate(article.publishedAt)}</time>
                    <span>Terbit pertama kali</span>
                  </li>
                </ol>
              </section>

              {tags.length > 0 && (
                <section aria-labelledby="tag-artikel">
                  <h2 className="end-title" id="tag-artikel">
                    Tag
                  </h2>
                  <ul className="chips" style={{ marginTop: 0 }}>
                    {tags.map((t) => (
                      <li key={t.id}>
                        <Link className="chip" href={`/tag/${t.slug}`}>
                          {t.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {authors.length > 0 && (
                <section aria-labelledby="tentang-penulis">
                  <h2 className="end-title" id="tentang-penulis">
                    Tentang penulis
                  </h2>
                  {authors.map((a) => (
                    <div className="author-card" key={a.id}>
                      <Avatar user={a} size={56} />
                      <div>
                        <h3>
                          <Link href={`/penulis/${a.slug}`}>{a.name}</Link>
                        </h3>
                        {a.jobTitle && <p className="role">{a.jobTitle}</p>}
                        {a.bio && <p>{a.bio}</p>}
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {giscus && article.slug && (
                <section aria-labelledby="komentar" className="comments">
                  <h2 className="end-title" id="komentar">
                    Komentar{comments ? ` (${comments})` : ''}
                  </h2>
                  <p className="comments__hint">Masuk dengan akun GitHub untuk berkomentar. Diskusinya tersimpan di GitHub Discussions.</p>
                  <Comments config={giscus} term={article.slug} />
                </section>
              )}
            </div>
          </div>

          {headings.length > 2 && <Toc headings={headings} />}
        </div>

        {!isDraft && <AdSlot place="articleEnd" />}

        {related.length > 0 && cat && (
          <section aria-labelledby="terkait" className="related">
            <div className="bar-head">
              <h2 id="terkait">Masih dari {cat.name}</h2>
              <Link className="more-link" href={`/kategori/${cat.slug}`}>
                Lihat semua
              </Link>
            </div>
            <TileGrid docs={related} headingLevel={3} />
          </section>
        )}
      </div>
    </article>
  )
}
