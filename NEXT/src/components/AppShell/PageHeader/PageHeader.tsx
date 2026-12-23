'use client'

import { usePathname } from 'next/navigation'

import { formatDay } from '@utils/formatDay/formatDay'

import { useToday } from '@hooks/useToday/useToday'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { findActiveNav } from '../AppShell.utils'
import { pageHeaderMessages } from './PageHeader.messages'
import type { IPageHeaderMessages } from './PageHeader.types'

import styles from './PageHeader.module.scss'

export const PageHeader = ({ messages }: IPageHeaderMessages) => {
  const { activeItem } = findActiveNav(usePathname())
  const today = useToday()

  const { notFound, quickAdd } = { ...pageHeaderMessages, ...messages }
  const title = activeItem?.label ?? notFound

  return (
    <header className={styles.header}>
      <div>
        <Typography as="h1" variant="headingLg">
          <span className={styles.mobileOnly}>{activeItem?.mobileTitle ?? title}</span>
          <span className={styles.fromTablet}>{title}</span>
        </Typography>
        <div className={styles.date}>
          {today && (
            <>
              <Typography as="p" className={styles.mobileOnly} tone="secondary" variant="bodySm">
                {formatDay(today)}
              </Typography>
              <Typography as="p" className={styles.fromTablet} tone="secondary" variant="bodyMd">
                {formatDay(today)} {today.getFullYear()}
              </Typography>
            </>
          )}
        </div>
      </div>
      <Button className={styles.fromTablet} disabled icon="plus" variant="secondary">
        {quickAdd}
      </Button>
    </header>
  )
}
