import type { ReactNode } from 'react'

import { SettingsLayout } from '@components/SettingsLayout/SettingsLayout'

interface ISettingsRouteLayoutProps {
  children: ReactNode
}

export default function SettingsRouteLayout({ children }: ISettingsRouteLayoutProps) {
  return <SettingsLayout>{children}</SettingsLayout>
}
