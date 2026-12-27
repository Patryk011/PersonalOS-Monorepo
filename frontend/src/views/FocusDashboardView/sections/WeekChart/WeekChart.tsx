import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import { PlanLegend } from '@molecules/PlanLegend/PlanLegend'
import { Section } from '@molecules/Section/Section'

import { weekChartText } from './WeekChart.consts'
import type { IWeekChartProps } from './WeekChart.types'
import { toColumns, toWeekText } from './WeekChart.utils'

import styles from './WeekChart.module.scss'

export const WeekChart = ({ progress }: IWeekChartProps) => (
  <Section aside={<PlanLegend />} id="week-chart" title={weekChartText.title}>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
      {toWeekText(progress)}
    </Typography>
    <ol className={styles.columns}>
      {toColumns(progress).map(({ actualPercent, date, duration, heightPercent, kind, name }) => (
        <li key={date}>
          <div className={styles.bar}>
            <div style={{ height: `${heightPercent}%` }}>
              <PlanBar actualPercent={actualPercent} direction="upward" tone="focus" />
            </div>
          </div>
          <Typography as="div" variant="bodySm">
            {name}
          </Typography>
          <Typography as="div" className={styles.kind} tone="secondary" variant="bodySm">
            {kind}
          </Typography>
          <Typography as="div" hasTabularNumbers tone="secondary" variant="bodySm">
            {duration}
          </Typography>
        </li>
      ))}
    </ol>
  </Section>
)
