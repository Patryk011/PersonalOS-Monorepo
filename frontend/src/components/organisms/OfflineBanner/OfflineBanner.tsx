'use client'

import { useIsOffline } from '@hooks/useIsOffline/useIsOffline'

import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { offlineBannerMessages } from './OfflineBanner.messages'
import type { IOfflineBannerProps } from './OfflineBanner.types'

import styles from './OfflineBanner.module.scss'

export const OfflineBanner = ({ messages }: IOfflineBannerProps) => {
  const isOffline = useIsOffline()

  const { offline } = { ...offlineBannerMessages, ...messages }

  return (
    // Stays in the page while online, because the icon file cannot be loaded without a connection.
    <div className={styles.offlineBanner} hidden={!isOffline} role="alert">
      <Icon name="wifi-off" size="sm" />
      <Typography variant="bodyMd">{offline}</Typography>
    </div>
  )
}
