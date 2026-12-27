import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import { PlanLegend } from '@components/PlanLegend/PlanLegend'
import { Section } from '@components/Section/Section'

import { weeklyTrendText } from './WeeklyTrend.consts'
import type { TWeeklyTrendProps } from './WeeklyTrend.types'
import { toTrend, toTrendText } from './WeeklyTrend.utils'

import styles from './WeeklyTrend.module.scss'

export const WeeklyTrend = ({ days }: TWeeklyTrendProps) => (
  <Section aside={<PlanLegend />} id="weekly-trend" title={weeklyTrendText.title}>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
      {toTrendText(days)}
    </Typography>
    <ol className={styles.trend}>
      {toTrend(days).map(({ actualPercent, duration, from, range, widthPercent }) => (
        <li className={styles.week} key={from}>
          <Typography hasTabularNumbers variant="labelSm">
            {range}
          </Typography>
          <div className={styles.bar}>
            {widthPercent > 0 && (
              <div style={{ width: `${widthPercent}%` }}>
                <PlanBar actualPercent={actualPercent} tone="focus" />
              </div>
            )}
          </div>
          <Typography className={styles.duration} hasTabularNumbers tone="secondary" variant="bodySm">
            {duration}
          </Typography>
        </li>
      ))}
    </ol>
  </Section>
)
