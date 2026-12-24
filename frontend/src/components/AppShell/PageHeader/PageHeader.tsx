'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { formatDay } from '@utils/formatDay/formatDay'

import { useSession } from '@hooks/useSession/useSession'
import { useToday } from '@hooks/useToday/useToday'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { settingsPage } from '../AppShell.consts'
import { findPage } from '../AppShell.utils'
import { pageHeaderMessages } from './PageHeader.messages'
import type { IPageHeaderMessages } from './PageHeader.types'
import { actionsVariants, dateVariants } from './PageHeader.variants'

import styles from './PageHeader.module.scss'

export const PageHeader = ({ messages }: IPageHeaderMessages) => {
  const page = findPage(usePathname())
  const session = useSession()
  const today = useToday()

  const { backToSettings, notFound, openProfile, quickAdd } = { ...pageHeaderMessages, ...messages }
  const title = page?.title ?? notFound
  const isSubpage = page?.backHref !== undefined
  const day = today && formatDay(today)

  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        {page?.backHref && (
          <Button className={styles.mobileOnly} href={page.backHref} icon="chevron-left" isIconOnly variant="ghost">
            {backToSettings}
          </Button>
        )}
        <div>
          <Typography as="h1" variant="headingLg">
            <span className={styles.mobileOnly}>{page?.mobileTitle ?? title}</span>
            <span className={styles.fromTablet}>{title}</span>
          </Typography>
          <div className={dateVariants({ isSubpage })}>
            {day && (
              <>
                <Typography as="p" className={styles.mobileOnly} tone="secondary" variant="bodySm">
                  {page === settingsPage ? session?.data?.profile.name : day}
                </Typography>
                <Typography as="p" className={styles.fromTablet} tone="secondary" variant="bodyMd">
                  {day} {today.getFullYear()}
                </Typography>
              </>
            )}
          </div>
        </div>
      </div>
      <div className={actionsVariants({ isSubpage })}>
        <Button className={styles.quickAdd} disabled icon="plus" variant="secondary">
          {quickAdd}
        </Button>
        {session && (
          <Link aria-label={openProfile} href="/settings/profile">
            <Typography as="div" className={styles.avatar} variant="labelMd">
              {session.data?.profile.name.charAt(0).toUpperCase()}
            </Typography>
          </Link>
        )}
      </div>
    </header>
  )
}
