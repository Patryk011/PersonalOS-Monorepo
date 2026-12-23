import type { Metadata } from 'next'

import { DashboardView } from '@views/DashboardView/DashboardView'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  return <DashboardView />
}
