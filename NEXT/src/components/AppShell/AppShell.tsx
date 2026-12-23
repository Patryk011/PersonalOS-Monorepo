import { Typography } from '@ui/Typography/Typography'

import type { IAppShellProps } from './AppShell.types'
import { BottomNav } from './BottomNav/BottomNav'
import { PageHeader } from './PageHeader/PageHeader'
import { Sidebar } from './Sidebar/Sidebar'

import styles from './AppShell.module.scss'

export const AppShell = ({ children }: IAppShellProps) => (
  <div className={styles.shell}>
    <a className={styles.skipLink} href="#content">
      <Typography variant="labelMd">Skip to content</Typography>
    </a>
    <Sidebar />
    <div className={styles.page}>
      <PageHeader />
      <main className={styles.content} id="content" tabIndex={-1}>
        {children}
      </main>
    </div>
    <BottomNav />
  </div>
)
