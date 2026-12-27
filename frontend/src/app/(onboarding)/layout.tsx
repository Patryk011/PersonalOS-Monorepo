import type { ReactNode } from 'react'

import { SessionProvider } from '@providers/SessionProvider/SessionProvider'

interface IOnboardingLayoutProps {
  children: ReactNode
}

export default function OnboardingLayout({ children }: IOnboardingLayoutProps) {
  return <SessionProvider>{children}</SessionProvider>
}
