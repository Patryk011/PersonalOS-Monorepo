import { PlanMark } from '@ui/PlanMark/PlanMark'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { dayTimelineText } from './DayTimeline.consts'

import styles from './DayTimeline.module.scss'

export const DayTimeline = () => (
  <Section
    aside={
      <div className={styles.legend}>
        <PlanMark kind="actual">{dayTimelineText.actual}</PlanMark>
        <PlanMark kind="planned">{dayTimelineText.planned}</PlanMark>
      </div>
    }
    id="timeline"
    title={dayTimelineText.title}
  >
    <div className={styles.emptyDay}>
      <div aria-hidden="true" className={styles.ends}>
        <Typography tone="secondary" variant="labelMd">
          {dayTimelineText.start}
        </Typography>
        <Typography tone="secondary" variant="labelMd">
          {dayTimelineText.end}
        </Typography>
      </div>
      <div className={styles.rail} />
      <div>
        <Typography as="p" variant="labelMd">
          {dayTimelineText.emptyTitle}
        </Typography>
        <Typography as="p" tone="secondary" variant="bodySm">
          {dayTimelineText.emptyDescription}
        </Typography>
      </div>
    </div>
  </Section>
)
