import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { getSeoAudit } from '@/lib/admin-data'
import type { SiteSetting } from '@/payload-types'

import { AlertIcon, CheckIcon, GlobeIcon, SearchIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { Card } from '../Widgets'

export async function Seo(props: AdminViewServerProps) {
  const { payload, searchParams } = props
  const showAll = searchParams?.tampil === 'semua'
  const [audit, settings] = await Promise.all([getSeoAudit(payload), payload.findGlobal({ slug: 'site-settings', depth: 0 }) as Promise<SiteSetting>])
  const needs = audit.filter((a) => a.score < 100)
  const rows = showAll ? audit : needs
  const avg = audit.length ? Math.round(audit.reduce((n, a) => n + a.score, 0) / audit.length) : 0

  const site = [
    { ok: Boolean(settings.description && settings.description.length >= 70), label: 'Deskripsi situs', hint: 'Dipakai di beranda, RSS, dan llms.txt.' },
    { ok: settings.allowAiCrawlers !== false, label: 'Crawler AI diizinkan', hint: 'Artikel bisa dikutip ChatGPT, Claude, Perplexity (GEO).' },
    { ok: Boolean(settings.llmsIntro), label: 'Pengantar llms.txt', hint: 'Paragraf yang menjelaskan situs ini kepada model bahasa.' },
    { ok: (settings.social ?? []).length > 0, label: 'Profil media sosial', hint: 'Dipakai sebagai sameAs di data terstruktur organisasi.' },
  ]

  return (
    <AdminPage props={props} title="Optimasi SEO" description="Pemeriksaan otomatis untuk setiap artikel terbit: hal-hal yang memengaruhi tampilan di Google dan peluang dikutip mesin jawaban AI.">
      <section className="dk-stats" aria-label="Ringkasan SEO">
        <div>
          <p>Skor rata-rata</p>
          <strong>{audit.length ? `${avg}%` : '—'}</strong>
          <small>dari {audit.length} artikel terbit</small>
        </div>
        <div>
          <p>Perlu perbaikan</p>
          <strong>{needs.length}</strong>
          <small>artikel dengan minimal satu catatan</small>
        </div>
        <div>
          <p>Lolos semua</p>
          <strong>{audit.length - needs.length}</strong>
          <small>artikel</small>
        </div>
      </section>

      <div className="dk-grid dk-grid--seo">
        <Card
          title="Artikel"
          icon={<SearchIcon className="dk-card__icon" />}
          action={
            <div className="dk-tabs" role="group" aria-label="Tampilkan">
              <Link className="dk-tabs__item" href="/admin/seo" aria-current={!showAll ? 'true' : undefined}>
                Perlu perbaikan
              </Link>
              <Link className="dk-tabs__item" href="/admin/seo?tampil=semua" aria-current={showAll ? 'true' : undefined}>
                Semua
              </Link>
            </div>
          }
        >
          {rows.length ? (
            <ul className="dk-audit">
              {rows.map((a) => (
                <li key={a.id}>
                  <span className={`dk-score ${a.score >= 85 ? 'is-good' : a.score >= 60 ? 'is-mid' : 'is-bad'}`}>{a.score}</span>
                  <div className="dk-audit__main">
                    <Link href={`/admin/collections/articles/${a.id}`}>{a.title}</Link>
                    <ul className="dk-audit__checks">
                      {a.checks
                        .filter((c) => showAll || !c.ok)
                        .map((c) => (
                          <li key={c.key} className={c.ok ? 'is-ok' : 'is-fail'} title={c.hint}>
                            {c.ok ? <CheckIcon /> : <AlertIcon />}
                            <span>
                              {c.label}
                              {!c.ok && <small>{c.hint}</small>}
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                  <Link className="dk-btn dk-btn--ghost" href={`/admin/collections/articles/${a.id}`}>
                    Perbaiki
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dk-empty">{audit.length ? 'Semua artikel terbit lolos pemeriksaan.' : 'Belum ada artikel terbit.'}</p>
          )}
        </Card>

        <Card title="Tingkat situs" icon={<GlobeIcon className="dk-card__icon" />}>
          <ul className="dk-checklist">
            {site.map((c) => (
              <li key={c.label} className={c.ok ? 'is-ok' : 'is-fail'}>
                {c.ok ? <CheckIcon /> : <AlertIcon />}
                <span>
                  <strong>{c.label}</strong>
                  <small>{c.hint}</small>
                </span>
              </li>
            ))}
          </ul>
          <Link className="dk-btn dk-btn--ghost dk-btn--block" href="/admin/globals/site-settings">
            Buka Pengaturan situs
          </Link>
          <p className="dk-card__note">
            Sitemap, robots.txt, RSS, llms.txt, dan data terstruktur dibuat otomatis:{' '}
            <a href="/sitemap.xml" target="_blank" rel="noopener">
              sitemap.xml
            </a>{' '}
            ·{' '}
            <a href="/llms.txt" target="_blank" rel="noopener">
              llms.txt
            </a>
          </p>
        </Card>
      </div>
    </AdminPage>
  )
}
