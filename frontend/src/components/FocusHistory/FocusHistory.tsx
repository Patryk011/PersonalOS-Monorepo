import { Typography } from '@atoms/Typography/Typography'

import { FocusTracker } from '@components/FocusTracker/FocusTracker'
import { Section } from '@components/Section/Section'

import { historyText } from './FocusHistory.consts'
import type { IFocusHistoryProps } from './FocusHistory.types'
import { toSummary } from './FocusHistory.utils'

import styles from './FocusHistory.module.scss'

export const FocusHistory = ({ progress: { days, today } }: IFocusHistoryProps) => (
  <Section id="focus-history" title={historyText.title}>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
      {toSummary(days, today)}
    </Typography>
    <div className={styles.tracker}>
      <FocusTracker days={days} outlinedDate={today} today={today} />
    </div>
  </Section>
)
