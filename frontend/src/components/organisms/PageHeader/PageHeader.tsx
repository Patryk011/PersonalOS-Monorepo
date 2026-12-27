'use client'

import { Suspense } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useMusic } from '@hooks/useMusic/useMusic'
import { useSession } from '@hooks/useSession/useSession'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { quickAddId } from '@organisms/QuickAdd/QuickAdd.consts'
import { musicHref } from '@organisms/Sidebar/Sidebar.consts'

import { HeaderDay } from './HeaderDay/HeaderDay'
import { settingsPage } from './PageHeader.consts'
import { pageHeaderMessages } from './PageHeader.messages'
import type { IPageHeaderMessages } from './PageHeader.types'
import { findPage } from './PageHeader.utils'
import { actionsVariants, dateVariants } from './PageHeader.variants'
import { RunningTimer } from './RunningTimer/RunningTimer'

import styles from './PageHeader.module.scss'

export const PageHeader = ({ messages }: IPageHeaderMessages) => {
  const music = useMusic()
  const pathname = usePathname()
  const session = useSession()

  const { backToSettings, notFound, openProfile, pauseMusic, playMusic, quickAdd } = {
    ...pageHeaderMessages,
    ...messages,
  }
  const page = findPage(pathname)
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
        {music?.hasSound && pathname !== musicHref && (
          <Button
            icon={music.isHeard ? 'pause' : 'play'}
            isIconOnly
            onClick={music.isHeard ? music.pause : music.play}
            title={music.isHeard ? pauseMusic : playMusic}
            variant="ghost"
          >
            {music.isHeard ? pauseMusic : playMusic}
          </Button>
        )}
        <RunningTimer />
        <Button className={styles.quickAdd} icon="plus" popoverTarget={quickAddId} variant="secondary">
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
