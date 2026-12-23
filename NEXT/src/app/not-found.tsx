import type { Metadata } from 'next'

import { AppShell } from '@components/AppShell/AppShell'

import { NotFoundView } from '@views/NotFoundView/NotFoundView'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  return (
    <AppShell>
      <NotFoundView />
    </AppShell>
  )
}
