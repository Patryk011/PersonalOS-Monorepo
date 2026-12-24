'use client'

import { Suspense } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useSession } from '@hooks/useSession/useSession'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { settingsPage } from '../AppShell.consts'
import { findPage } from '../AppShell.utils'
import { HeaderDay } from './HeaderDay/HeaderDay'
import { pageHeaderMessages } from './PageHeader.messages'
import type { IPageHeaderMessages } from './PageHeader.types'
import { actionsVariants, dateVariants } from './PageHeader.variants'

import styles from './PageHeader.module.scss'

export const PageHeader = ({ messages }: IPageHeaderMessages) => {
  const page = findPage(usePathname())
  const session = useSession()

  const { backToSettings, notFound, openProfile, quickAdd } = { ...pageHeaderMessages, ...messages }
  const title = page?.title ?? notFound
  const isSubpage = page?.backHref !== undefined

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
            <Suspense>
              <Typography as="p" className={styles.mobileOnly} tone="secondary" variant="bodySm">
                {page === settingsPage ? session?.data?.profile.name : <HeaderDay />}
              </Typography>
              <Typography as="p" className={styles.fromTablet} tone="secondary" variant="bodyMd">
                <HeaderDay hasYear />
              </Typography>
            </Suspense>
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
