import type { ReactNode } from 'react'

import { AuthLayout } from '@templates/AuthLayout/AuthLayout'

import { appName } from '../layout.consts'

interface IAuthRouteLayoutProps {
  children: ReactNode
}

export default function AuthRouteLayout({ children }: IAuthRouteLayoutProps) {
  return <AuthLayout appName={appName}>{children}</AuthLayout>
}
