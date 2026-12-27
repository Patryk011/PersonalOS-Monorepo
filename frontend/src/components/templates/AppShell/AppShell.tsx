import { Typography } from '@atoms/Typography/Typography'

import { BottomNav } from '@organisms/BottomNav/BottomNav'
import { DemoBanner } from '@organisms/DemoBanner/DemoBanner'
import { ModuleTabs } from '@organisms/ModuleTabs/ModuleTabs'
import { OfflineBanner } from '@organisms/OfflineBanner/OfflineBanner'
import { PageHeader } from '@organisms/PageHeader/PageHeader'
import { QuickAdd } from '@organisms/QuickAdd/QuickAdd'
import { SessionAlarm } from '@organisms/SessionAlarm/SessionAlarm'
import { Sidebar } from '@organisms/Sidebar/Sidebar'

import { appShellMessages } from './AppShell.messages'
import type { IAppShellProps } from './AppShell.types'

import styles from './AppShell.module.scss'

export const AppShell = ({ children, messages }: IAppShellProps) => {
  const { skipToContent } = { ...appShellMessages, ...messages }

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#content">
        <Typography variant="labelMd">{skipToContent}</Typography>
      </a>
      <Sidebar />
      <div className={styles.page}>
        <PageHeader />
        <ModuleTabs />
        <main className={styles.content} id="content" tabIndex={-1}>
          <OfflineBanner />
          <DemoBanner />
          {children}
        </main>
      </div>
      <BottomNav />
      <QuickAdd />
      <SessionAlarm />
    </div>
  )
}
