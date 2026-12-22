import Link from 'next/link'

import { Avatar } from '@/components/site/Bits'
import type { PublicAuthor } from '@/lib/data'

/** "Di balik tulisan": orang-orang yang menulis, agar pembaca tahu siapa yang berbicara. */
export function AuthorStrip({ authors }: { authors: (PublicAuthor & { count: number })[] }) {
  return (
    <section className="authors" aria-labelledby="penulis-judul">
      <div className="bar-head">
        <h2 id="penulis-judul">Di balik tulisan</h2>
      </div>
      <ul className="author-tiles">
        {authors.map((a) => (
          <li key={a.id} className="author-tile">
            <Avatar user={a} size={64} />
            <div>
              <h3>
                <Link href={`/penulis/${a.slug}`}>{a.name}</Link>
              </h3>
              {a.jobTitle && <p className="author-tile__role">{a.jobTitle}</p>}
              {a.bio && <p className="author-tile__bio">{a.bio}</p>}
              <p className="author-tile__count">{a.count} artikel</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
