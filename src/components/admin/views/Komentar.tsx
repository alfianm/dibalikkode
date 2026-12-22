import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { getCommentCount, getGiscus } from '@/lib/data'

import { ExternalIcon, MessageIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { Card, fmtCount } from '../Widgets'

export async function Komentar(props: AdminViewServerProps) {
  const { payload } = props
  const giscus = await getGiscus()

  if (!giscus) {
    return (
      <AdminPage props={props} title="Komentar" description="Komentar pembaca memakai Giscus: tersimpan di GitHub Discussions, gratis, tanpa iklan dan pelacak.">
        <Card title="Aktifkan komentar" icon={<MessageIcon className="dk-card__icon" />}>
          <ol className="dk-steps">
            <li>Buat repositori publik di GitHub (misalnya <code>dibalikkode/diskusi</code>) dan aktifkan fitur Discussions di Settings.</li>
            <li>
              Pasang aplikasi giscus ke repositori itu dari{' '}
              <a href="https://github.com/apps/giscus" target="_blank" rel="noopener">
                github.com/apps/giscus
              </a>
              .
            </li>
            <li>
              Buka{' '}
              <a href="https://giscus.app/id" target="_blank" rel="noopener">
                giscus.app
              </a>
              , isi nama repositori, pilih kategori diskusi (misalnya &quot;Komentar&quot;), lalu salin nilai <code>data-repo-id</code> dan{' '}
              <code>data-category-id</code>.
            </li>
            <li>Tempel keempat nilai di Pengaturan situs → tab Komentar, lalu simpan.</li>
          </ol>
          <Link className="dk-btn" href="/admin/globals/site-settings">
            Buka Pengaturan situs
          </Link>
        </Card>
      </AdminPage>
    )
  }

  const res = await payload.find({
    collection: 'articles',
    where: { and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }] },
    sort: '-publishedAt',
    limit: 60,
    depth: 0,
    select: { title: true, slug: true },
  })
  const rows = (await Promise.all(res.docs.map(async (a) => ({ ...a, count: await getCommentCount(a.slug ?? '') })))).sort(
    (a, b) => (b.count ?? -1) - (a.count ?? -1),
  )
  const total = rows.reduce((n, r) => n + (r.count ?? 0), 0)
  const repoUrl = `https://github.com/${giscus.repo}/discussions`

  return (
    <AdminPage
      props={props}
      title="Komentar"
      description={`${fmtCount(total)} komentar dan balasan di ${rows.length} artikel terbaru. Moderasi (sembunyikan, hapus, kunci) dilakukan di GitHub Discussions.`}
      actions={
        <a className="dk-btn" href={repoUrl} target="_blank" rel="noopener">
          Buka GitHub Discussions <ExternalIcon />
        </a>
      }
    >
      <Card title="Per artikel" icon={<MessageIcon className="dk-card__icon" />}>
        <ul className="dk-rank">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="dk-rank__main">
                <Link href={`/admin/collections/articles/${r.id}`}>{r.title}</Link>
              </div>
              <span className="dk-rank__val">{r.count == null ? '—' : fmtCount(r.count)}</span>
              <a className="dk-link" href={`${repoUrl}?discussions_q=${encodeURIComponent(r.slug ?? '')}`} target="_blank" rel="noopener">
                Diskusi <ExternalIcon />
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </AdminPage>
  )
}
