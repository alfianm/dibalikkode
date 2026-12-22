/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { ArticleTile } from '@/components/home/ArticleTile'
import { AuthorStrip } from '@/components/home/AuthorStrip'
import { CoverArt } from '@/components/home/CoverArt'
import { LatestGrid } from '@/components/home/LatestGrid'
import { NewsletterForm } from '@/components/home/NewsletterForm'
import { SnippetCard } from '@/components/home/SnippetCard'
import { AdSlot } from '@/components/ads/AdSlot'
import { ContinueReading } from '@/components/reader/ContinueReading'
import { SeriesCard } from '@/components/series/SeriesCard'
import { asCategory, asMedia, Empty } from '@/components/site/Bits'
import { ChevronLeft, ChevronRight } from '@/components/site/Chevrons'
import { ArrowRightIcon, FlameIcon, SendIcon } from '@/components/site/Icons'
import { MetaIcons } from '@/components/site/MetaIcons'
import {
  getActiveAuthors,
  getArticles,
  getCategoryCounts,
  getCommentCounts,
  getFeatured,
  getPages,
  getPopular,
  getSeriesList,
  getSettings,
  getSnippetOfTheDay,
  getViewTotals,
} from '@/lib/data'
import { formatCount, formatMediumDate, mediaUrl } from '@/lib/site'

export const revalidate = 600

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function HomePage() {
  const [settings, featured, latest, topics, popular, pages, series, snippet, authors] = await Promise.all([
    getSettings(),
    getFeatured(),
    getArticles({ limit: 25 }),
    getCategoryCounts(),
    getPopular(),
    getPages(),
    getSeriesList(),
    getSnippetOfTheDay(),
    getActiveAuthors(),
  ])

  const lead = featured ?? latest.docs[0] ?? null
  const rest = latest.docs.filter((a) => a.id !== lead?.id)
  const leadCat = asCategory(lead?.category)
  const leadCover = asMedia(lead?.cover)
  const chips = topics.filter((t) => t.count > 0).map((t) => ({ slug: t.slug ?? '', name: t.name, icon: t.icon }))
  const hasAbout = pages.some((p) => p.slug === 'tentang')
  const shown = [...(lead ? [lead] : []), ...rest, ...popular]
  const [views, comments] = await Promise.all([
    getViewTotals(shown.map((a) => a.id)),
    getCommentCounts([...(lead ? [lead.slug ?? ''] : []), ...rest.map((a) => a.slug ?? '')]),
  ])

  return (
    <div className="wrap home">
      <ContinueReading />
      <h1 className="sr-only">
        {settings.siteName}: {settings.heroHeadline}
      </h1>

      <div className="home__main">
        {lead ? (
          <section className="hero-card" aria-label="Artikel sorotan">
            <div className="hero-card__text">
              {leadCat && (
                <Link className="badge" href={`/kategori/${leadCat.slug}`}>
                  {leadCat.name}
                </Link>
              )}
              <h2 className="hero-card__title">
                <Link href={`/artikel/${lead.slug}`}>{lead.title}</Link>
              </h2>
              {(lead.description || lead.summary) && <p className="hero-card__summary">{lead.description || lead.summary}</p>}
              <Link className="btn btn--primary btn--lg" href={`/artikel/${lead.slug}`} aria-label={`Baca selengkapnya: ${lead.title}`}>
                Baca selengkapnya <ArrowRightIcon />
              </Link>
              <MetaIcons
                date={lead.publishedAt}
                minutes={lead.readingTime}
                views={views.get(lead.id)}
                comments={comments.get(lead.slug ?? '')}
                commentsHref={`/artikel/${lead.slug}#komentar`}
              />
            </div>
            <div className={`hero-card__media${leadCover?.url ? ' hero-card__media--photo' : ''}`}>
              {leadCover?.url ? (
                <Image
                  src={mediaUrl(leadCover.url)}
                  alt={leadCover.alt}
                  width={leadCover.width ?? 1600}
                  height={leadCover.height ?? 1000}
                  sizes="(max-width: 900px) 100vw, 440px"
                  priority
                />
              ) : (
                <div className="hero-mark" aria-hidden>
                  <ChevronLeft className="hero-mark__l" />
                  <ChevronRight className="hero-mark__r" />
                </div>
              )}
            </div>
          </section>
        ) : (
          <Empty title="Belum ada artikel yang terbit">
            <p>Tulis dan terbitkan artikel pertama dari Ruang Redaksi.</p>
            <a className="btn btn--primary" href="/admin/collections/articles/create">
              Buka Ruang Redaksi
            </a>
          </Empty>
        )}

        {lead && (
          <LatestGrid
            chips={chips}
            items={rest.map((a) => ({
              id: a.id,
              cat: asCategory(a.category)?.slug ?? null,
              node: <ArticleTile article={a} views={views.get(a.id)} comments={comments.get(a.slug ?? '')} />,
            }))}
          />
        )}

        {series.length > 0 && (
          <section aria-labelledby="seri-judul">
            <div className="bar-head">
              <h2 id="seri-judul">Seri belajar</h2>
              <Link className="more-link" href="/seri">
                Semua seri <ArrowRightIcon />
              </Link>
            </div>
            <div className="series-grid">
              {series.slice(0, 2).map((s) => (
                <SeriesCard key={s.id} series={s} />
              ))}
            </div>
          </section>
        )}

        {authors.length > 0 && <AuthorStrip authors={authors} />}
      </div>

      <aside className="home__aside" aria-label="Langganan dan artikel populer">
        <section className="newsletter" id="langganan" aria-labelledby="nl-judul">
          <div className="newsletter__head">
            <SendIcon className="newsletter__icon" />
            <div>
              <h2 id="nl-judul">Berlangganan Newsletter</h2>
              <p>Dapatkan artikel terbaru langsung ke email kamu.</p>
            </div>
          </div>
          <NewsletterForm source="/" />
        </section>

        {popular.length > 0 && (
          <section className="popular" aria-labelledby="populer">
            <h2 id="populer" className="popular__title">
              <FlameIcon /> Artikel Populer
            </h2>
            <ol className="popular__list">
              {popular.map((a, i) => {
                const cover = asMedia(a.cover)
                return (
                  <li key={a.id} className="popular__item">
                    <div className="popular__thumb">
                      {cover?.url ? (
                        <Image src={mediaUrl(cover.sizes?.card?.url || cover.url)} alt="" width={160} height={100} sizes="96px" />
                      ) : (
                        <CoverArt seed={asCategory(a.category)?.slug ?? a.slug ?? ''} icon={asCategory(a.category)?.icon} order={asCategory(a.category)?.order} size="sm" />
                      )}
                    </div>
                    <span className="popular__rank" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <h3>
                        <Link href={`/artikel/${a.slug}`}>{a.title}</Link>
                      </h3>
                      <p className="popular__meta">
                        {a.readingTime ?? 1} menit baca ·{' '}
                        {views.get(a.id) ? (
                          `${formatCount(views.get(a.id)!)} dibaca`
                        ) : (
                          <time dateTime={a.publishedAt ?? undefined}>{formatMediumDate(a.publishedAt)}</time>
                        )}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        <AdSlot place="homeAside" />

        {snippet && <SnippetCard snippet={snippet} />}

        <section className="about-card" aria-labelledby="tentang-kami">
          <h2 id="tentang-kami" className="about-card__logo">
            <img className="theme-light-only" src="/brand/logo-lengkap.png" alt={`${settings.siteName} — ${settings.tagline}`} width={250} height={48} loading="lazy" />
            <img className="theme-dark-only" src="/brand/logo-lengkap-gelap.png" alt={`${settings.siteName} — ${settings.tagline}`} width={250} height={48} loading="lazy" />
          </h2>
          <p>{settings.aboutBlurb || settings.description}</p>
          {hasAbout && (
            <Link className="btn btn--ghost" href="/tentang">
              Tentang kami <ArrowRightIcon />
            </Link>
          )}
        </section>
      </aside>
    </div>
  )
}
