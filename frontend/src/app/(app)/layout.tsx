import type { ReactNode } from 'react'

import { AlarmProvider } from '@providers/AlarmProvider/AlarmProvider'
import { MusicProvider } from '@providers/MusicProvider/MusicProvider'
import { SessionProvider } from '@providers/SessionProvider/SessionProvider'

import { SessionGate } from '@organisms/SessionGate/SessionGate'

import { AppShell } from '@components/AppShell/AppShell'

interface IAppLayoutProps {
  children: ReactNode
}

export default function AppLayout({ children }: IAppLayoutProps) {
  return (
    <SessionProvider>
      <MusicProvider>
        <AlarmProvider>
          <AppShell>
            <SessionGate>{children}</SessionGate>
          </AppShell>
        </AlarmProvider>
      </MusicProvider>
    </SessionProvider>
  )
}
