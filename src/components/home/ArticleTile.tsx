import Image from 'next/image'
import Link from 'next/link'

import { ReadBar } from '@/components/reader/ReadMarks'
import { asCategory, asMedia } from '@/components/site/Bits'
import { MetaIcons } from '@/components/site/MetaIcons'
import { levelLabel, type ArticleCard } from '@/lib/data'
import { mediaUrl } from '@/lib/site'

import { CoverArt } from './CoverArt'

/** Kartu artikel bersampul. Seluruh kartu bisa diklik lewat tautan judul; label kategori tetap tautan sendiri. */
export function ArticleTile({
  article,
  views,
  comments,
  headingLevel = 3,
}: {
  article: ArticleCard
  views?: number | null
  comments?: number | null
  headingLevel?: 2 | 3
}) {
  const cat = asCategory(article.category)
  const cover = asMedia(article.cover)
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="tile">
      <div className="tile__media">
        {cover?.url ? (
          <Image
            src={mediaUrl(cover.sizes?.card?.url || cover.url)}
            alt=""
            width={cover.sizes?.card?.width ?? 800}
            height={cover.sizes?.card?.height ?? 500}
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 300px"
          />
        ) : (
          <CoverArt seed={cat?.slug ?? article.slug ?? ''} icon={cat?.icon} order={cat?.order} />
        )}
        {article.slug && <ReadBar slug={article.slug} />}
      </div>
      <div className="tile__body">
        {cat && (
          <Link className="badge tile__cat" href={`/kategori/${cat.slug}`}>
            {cat.name}
          </Link>
        )}
        <H className="tile__title">
          <Link href={`/artikel/${article.slug}`}>{article.title}</Link>
        </H>
        {article.description && <p className="tile__desc">{article.description}</p>}
        <MetaIcons date={article.publishedAt} minutes={article.readingTime} views={views} comments={comments} level={levelLabel(article.level)} />
      </div>
    </article>
  )
}
