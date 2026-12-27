import type { ReactNode } from 'react'

import { SettingsLayout } from '@templates/SettingsLayout/SettingsLayout'

interface ISettingsRouteLayoutProps {
  children: ReactNode
}

export default function SettingsRouteLayout({ children }: ISettingsRouteLayoutProps) {
  return <SettingsLayout>{children}</SettingsLayout>
}
