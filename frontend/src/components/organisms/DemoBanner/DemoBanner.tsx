'use client'

import { useRouter } from 'next/navigation'

import { useDemo } from '@hooks/useDemo/useDemo'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { demoBannerMessages } from './DemoBanner.messages'
import type { IDemoBannerProps } from './DemoBanner.types'

import styles from './DemoBanner.module.scss'

export const DemoBanner = ({ messages }: IDemoBannerProps) => {
  const router = useRouter()
  const { endDemo, isDemo } = useDemo()

  const { leave, sampleData } = { ...demoBannerMessages, ...messages }

  if (!isDemo) {
    return null
  }

  const handleLeave = () => {
    endDemo()
    router.replace('/sign-in')
  }

  return (
    <div className={styles.demoBanner}>
      <Typography variant="bodySm">{sampleData}</Typography>
      <Button isSmall onClick={handleLeave} variant="ghost">
        {leave}
      </Button>
    </div>
  )
}
