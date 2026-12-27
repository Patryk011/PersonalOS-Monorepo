import { formatDuration } from '@utils/formatDuration/formatDuration'

import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { weekFocusText } from './WeekFocus.consts'
import type { IWeekFocusProps } from './WeekFocus.types'

import styles from './WeekFocus.module.scss'

export const WeekFocus = ({ progress: { weekActualSeconds, weekPlannedSeconds } }: IWeekFocusProps) => (
  <Section id="week-focus" title={weekFocusText.title}>
    {weekActualSeconds + weekPlannedSeconds > 0 ? (
      <>
        <PlanBar actualPercent={(weekActualSeconds / (weekPlannedSeconds || 1)) * 100} tone="focus" />
        <div className={styles.marks}>
          <PlanMark kind="actual" tone="focus">
            Actual {formatDuration(weekActualSeconds)}
          </PlanMark>
          <PlanMark kind="planned" tone="focus">
            Planned {formatDuration(weekPlannedSeconds)}
          </PlanMark>
        </div>
      </>
    ) : (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {weekFocusText.empty}
      </Typography>
    )}
  </Section>
)
