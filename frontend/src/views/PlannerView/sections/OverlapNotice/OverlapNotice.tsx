import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { overlapNoticeText } from './OverlapNotice.consts'
import type { IOverlapNoticeProps } from './OverlapNotice.types'
import { toOverlapText } from './OverlapNotice.utils'

import styles from './OverlapNotice.module.scss'

export const OverlapNotice = ({ items, overlaps }: IOverlapNoticeProps) => {
  if (overlaps.length === 0) {
    return null
  }

  return (
    <div className={styles.overlapNotice}>
      <Icon name="circle-alert" size="sm" />
      <Typography as="output" variant="bodyMd">
        {overlaps.map((overlap) => toOverlapText(overlap, items)).join(' ')} {overlapNoticeText.advice}
      </Typography>
    </div>
  )
}
