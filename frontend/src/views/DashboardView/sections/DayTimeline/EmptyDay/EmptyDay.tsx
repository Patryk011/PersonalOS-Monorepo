import { Typography } from '@atoms/Typography/Typography'

import { emptyDayText } from './EmptyDay.consts'

import styles from './EmptyDay.module.scss'

export const EmptyDay = () => (
  <div className={styles.emptyDay}>
    <div aria-hidden="true" className={styles.ends}>
      <Typography tone="secondary" variant="labelMd">
        {emptyDayText.start}
      </Typography>
      <Typography tone="secondary" variant="labelMd">
        {emptyDayText.end}
      </Typography>
    </div>
    <div className={styles.rail} />
    <div>
      <Typography as="p" variant="labelMd">
        {emptyDayText.title}
      </Typography>
      <Typography as="p" tone="secondary" variant="bodySm">
        {emptyDayText.description}
      </Typography>
    </div>
  </div>
)
