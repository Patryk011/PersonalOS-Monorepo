import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { daySummaryRows, daySummaryTitle } from './DaySummary.consts'

import styles from './DaySummary.module.scss'

export const DaySummary = () => (
  <Section id="summary" title={daySummaryTitle}>
    <dl>
      {daySummaryRows.map(({ emptyText, icon, label, tone }) => (
        <div className={styles.row} key={label}>
          <Typography as="dt" className={styles.label} variant="labelMd">
            <Icon name={icon} tone={tone} />
            {label}
          </Typography>
          <Typography as="dd" className={styles.value} tone="secondary" variant="bodySm">
            {emptyText}
          </Typography>
        </div>
      ))}
    </dl>
  </Section>
)
