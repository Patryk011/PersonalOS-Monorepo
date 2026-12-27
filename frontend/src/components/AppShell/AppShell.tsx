import { Typography } from '@atoms/Typography/Typography'

import { appShellMessages } from './AppShell.messages'
import type { IAppShellProps } from './AppShell.types'
import { BottomNav } from './BottomNav/BottomNav'
import { ModuleTabs } from './ModuleTabs/ModuleTabs'
import { OfflineBanner } from './OfflineBanner/OfflineBanner'
import { PageHeader } from './PageHeader/PageHeader'
import { QuickAdd } from './QuickAdd/QuickAdd'
import { SessionAlarm } from './SessionAlarm/SessionAlarm'
import { Sidebar } from './Sidebar/Sidebar'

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
          {children}
        </main>
      </div>
      <BottomNav />
      <QuickAdd />
      <SessionAlarm />
    </div>
  )
}
