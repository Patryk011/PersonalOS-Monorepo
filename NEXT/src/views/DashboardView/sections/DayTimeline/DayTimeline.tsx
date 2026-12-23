import { PlanMark } from '@ui/PlanMark/PlanMark'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import styles from './DayTimeline.module.scss'

export const DayTimeline = () => (
  <Section
    aside={
      <div className={styles.legend}>
        <PlanMark kind="actual">Actual</PlanMark>
        <PlanMark kind="planned">Planned</PlanMark>
      </div>
    }
    id="timeline"
    title="Today’s timeline"
  >
    <div className={styles.emptyDay}>
      <div aria-hidden="true" className={styles.ends}>
        <Typography tone="secondary" variant="labelMd">
          Start
        </Typography>
        <Typography tone="secondary" variant="labelMd">
          End
        </Typography>
      </div>
      <div className={styles.rail} />
      <div>
        <Typography as="p" variant="labelMd">
          Nothing planned yet
        </Typography>
        <Typography as="p" tone="secondary" variant="bodySm">
          Planned time is hatched. It turns solid as you do it.
        </Typography>
      </div>
    </div>
  </Section>
)
