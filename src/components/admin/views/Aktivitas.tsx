import type { AdminViewServerProps } from 'payload'

import { getActivity } from '@/lib/admin-data'

import { HistoryIcon } from '../AdminIcons'
import { AdminPage } from '../AdminPage'
import { ActivityList, Card } from '../Widgets'

export async function Aktivitas(props: AdminViewServerProps) {
  const items = await getActivity(props.payload, 40)
  return (
    <AdminPage props={props} title="Aktivitas" description="Artikel terbit, draf yang diperbarui, pelanggan newsletter, dan pengguna baru, dari yang terbaru.">
      <Card title="Linimasa" icon={<HistoryIcon className="dk-card__icon" />}>
        <ActivityList items={items} />
      </Card>
    </AdminPage>
  )
}
