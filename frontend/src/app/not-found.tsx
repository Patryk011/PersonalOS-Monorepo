import { AppShell } from '@components/AppShell/AppShell'

import { NotFoundView } from '@views/NotFoundView/NotFoundView'

import { notFoundMetadata } from './layout.consts'

export const metadata = notFoundMetadata

export default function NotFound() {
  return (
    <AppShell>
      <NotFoundView />
    </AppShell>
  )
}
