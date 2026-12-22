import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { defaultSubject, emailConfigured, lastIssue, newSince } from '@/lib/newsletter'
import type { Article, Category, NewsletterIssue } from '@/payload-types'

import { MailIcon, SendIcon, UsersIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { NewsletterComposer } from '../NewsletterComposer'
import { Card, fmtDateTime } from '../Widgets'

const numFmt = new Intl.NumberFormat('id-ID')

export async function Newsletter(props: AdminViewServerProps) {
  const { payload, initPageResult } = props
  const user = initPageResult.req.user as { email?: string; role?: string } | null
  const canSend = user?.role === 'admin' || user?.role === 'editor'
  const [active, stopped, last, issues] = await Promise.all([
    payload.count({ collection: 'subscribers', where: { status: { not_equals: 'berhenti' } }, overrideAccess: true }),
    payload.count({ collection: 'subscribers', where: { status: { equals: 'berhenti' } }, overrideAccess: true }),
    lastIssue(payload),
    payload.find({ collection: 'newsletter-issues', sort: '-sentAt', limit: 8, depth: 0, overrideAccess: true }),
  ])
  let candidates = await newSince(payload, last?.sentAt)
  const fresh = candidates.length > 0
  if (!fresh) candidates = await newSince(payload, null)

  return (
    <AdminPage
      props={props}
      title="Newsletter"
      description="Kirim rangkuman artikel ke pelanggan. Setiap email memuat tautan berhenti berlangganan; pelanggan yang berhenti tidak pernah dikirimi lagi."
      actions={
        <Link className="dk-btn dk-btn--ghost" href="/admin/collections/subscribers">
          <UsersIcon /> Daftar pelanggan
        </Link>
      }
    >
      <section className="dk-stats" aria-label="Ringkasan newsletter">
        <div>
          <p>Pelanggan aktif</p>
          <strong>{numFmt.format(active.totalDocs)}</strong>
          <small>{numFmt.format(stopped.totalDocs)} sudah berhenti</small>
        </div>
        <div>
          <p>Edisi terakhir</p>
          <strong>{last?.sentAt ? fmtDateTime(last.sentAt) : '—'}</strong>
          <small>{last ? `${numFmt.format(last.sentCount ?? 0)} terkirim` : 'Belum pernah mengirim'}</small>
        </div>
        <div>
          <p>Pengiriman email</p>
          <strong>{emailConfigured() ? 'Siap' : 'Belum diatur'}</strong>
          <small>{emailConfigured() ? `Lewat ${process.env.SMTP_HOST}` : 'Isi SMTP_HOST dkk. di .env server'}</small>
        </div>
      </section>

      {!emailConfigured() && (
        <Card title="Atur pengiriman email" icon={<MailIcon className="dk-card__icon" />}>
          <p className="dk-card__note" style={{ marginTop: 0 }}>
            Isi variabel berikut di <code>.env</code> server lalu mulai ulang aplikasi. Bisa memakai Resend, Brevo, Mailchimp Transactional, atau SMTP lain.
          </p>
          <pre className="dk-code">{`SMTP_HOST=smtp.resend.com\nSMTP_PORT=465\nSMTP_USER=resend\nSMTP_PASS=re_xxxxxxxx\nEMAIL_FROM=redaksi@domainmu.com\nEMAIL_FROM_NAME=DibalikKode`}</pre>
          <p className="dk-card__note">Alamat EMAIL_FROM harus dari domain yang sudah diverifikasi di layanan email agar tidak masuk spam.</p>
        </Card>
      )}

      <div className="dk-grid dk-grid--lists">
        <Card title="Tulis edisi" icon={<SendIcon className="dk-card__icon" />}>
          {canSend ? (
            <NewsletterComposer
              defaultSubject={defaultSubject()}
              defaultIntro={fresh ? `${candidates.length} artikel baru sejak edisi terakhir.` : ''}
              articles={candidates.map((a: Article) => ({
                id: a.id,
                title: a.title,
                category: typeof a.category === 'object' ? (a.category as Category)?.name ?? null : null,
                publishedAt: a.publishedAt ?? null,
              }))}
              preselect={fresh}
              recipients={active.totalDocs}
              testEmail={user?.email ?? ''}
              enabled={emailConfigured()}
            />
          ) : (
            <p className="dk-empty">Pengiriman newsletter hanya untuk editor dan admin.</p>
          )}
        </Card>
        <Card title="Edisi terkirim" icon={<MailIcon className="dk-card__icon" />}>
          {issues.docs.length ? (
            <ul className="dk-rank">
              {(issues.docs as NewsletterIssue[]).map((i) => (
                <li key={i.id}>
                  <div className="dk-rank__main">
                    <span>{i.subject}</span>
                    <small className="dk-muted">
                      {i.sentAt ? fmtDateTime(i.sentAt) : ''} · {i.automatic ? 'otomatis' : 'manual'}
                      {i.failedCount ? ` · ${i.failedCount} gagal` : ''}
                    </small>
                  </div>
                  <span className="dk-rank__val">{numFmt.format(i.sentCount ?? 0)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dk-empty">Belum ada edisi yang dikirim.</p>
          )}
          <p className="dk-card__note">
            Rangkuman mingguan otomatis: jadwalkan cron di VPS untuk memanggil <code>POST /api/newsletter/otomatis</code> (lihat README). Edisi otomatis hanya terkirim bila ada artikel baru.
          </p>
        </Card>
      </div>
    </AdminPage>
  )
}
