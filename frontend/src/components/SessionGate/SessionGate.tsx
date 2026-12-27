'use client'

import { useSession } from '@hooks/useSession/useSession'
import { useSetupRedirect } from '@hooks/useSetupRedirect/useSetupRedirect'

import { DaySkeleton } from '@components/DaySkeleton/DaySkeleton'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'

import type { ISessionGateProps } from './SessionGate.types'

export const SessionGate = ({ children }: ISessionGateProps) => {
  const session = useSession()

  const needsSetup = session?.data?.profile.onboardingCompleted === false

  useSetupRedirect(needsSetup)

  if (session?.hasFailed) {
    return <LoadFailure onRetry={session.retry} />
  }
  if (!session?.data || needsSetup) {
    return <DaySkeleton />
  }
  return children
}
