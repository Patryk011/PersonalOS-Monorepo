'use client'

import { usePathname } from 'next/navigation'

import { Typography } from '@atoms/Typography/Typography'

import { LinkList } from '@molecules/LinkList/LinkList'

import { settingsPages } from '@organisms/Sidebar/Sidebar.consts'

import { settingsLayoutMessages } from './SettingsLayout.messages'
import type { ISettingsLayoutProps } from './SettingsLayout.types'
import { settingsNavVariants } from './SettingsLayout.variants'

import styles from './SettingsLayout.module.scss'

export const SettingsLayout = ({ children, messages }: ISettingsLayoutProps) => {
  const pathname = usePathname()

  const { settings } = { ...settingsLayoutMessages, ...messages }
  const page = settingsPages.find(({ href }) => href === pathname)

  return (
    <div className={styles.settings}>
      <nav aria-label={settings} className={settingsNavVariants({ isPageOpen: page !== undefined })}>
        <LinkList currentHref={pathname} isMenuFromTablet items={settingsPages} />
      </nav>
      <div className={styles.page}>
        {page && (
          <Typography as="h2" className={styles.fromTablet} variant="headingMd">
            {page.label}
          </Typography>
        )}
        {children}
      </div>
    </div>
  )
}
