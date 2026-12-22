import { DefaultTemplate } from '@payloadcms/next/templates'
import { SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

/** Kerangka halaman kustom Ruang Redaksi: sidebar + header Payload, judul, dan isi. */
export function AdminPage({
  props,
  title,
  description,
  actions,
  children,
}: {
  props: AdminViewServerProps
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const { initPageResult, params, searchParams } = props
  const { req, permissions, locale, visibleEntities } = initPageResult
  if (!req.user) redirect('/admin/login')
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
      viewActions={req.payload.config.admin.components?.actions}
    >
      <SetStepNav nav={[{ label: title }]} />
      <div className="dk-page">
        <header className="dk-page__head">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {actions}
        </header>
        {children}
      </div>
    </DefaultTemplate>
  )
}
