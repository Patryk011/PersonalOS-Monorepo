import type { ReactNode } from 'react'

import { AppShell } from '@components/AppShell/AppShell'

interface IAppLayoutProps {
  children: ReactNode
}

export default function AppLayout({ children }: IAppLayoutProps) {
  return <AppShell>{children}</AppShell>
}
