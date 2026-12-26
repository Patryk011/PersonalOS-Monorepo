import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { historyText, levels } from './FocusHistory.consts'
import type { IFocusHistoryProps } from './FocusHistory.types'
import { toLevel, toMonths, toSummary, toWeekdays } from './FocusHistory.utils'
import { cellVariants } from './FocusHistory.variants'

import styles from './FocusHistory.module.scss'

export const FocusHistory = ({ progress: { days, today } }: IFocusHistoryProps) => (
  <Section id="focus-history" title={historyText.title}>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
      {toSummary(days, today)}
    </Typography>
    <div aria-hidden="true" className={styles.tracker}>
      <div className={styles.months}>
        {toMonths(days).map(({ column, month }) => (
          <Typography key={column} style={{ gridColumn: column }} tone="secondary" variant="bodySm">
            {month}
          </Typography>
        ))}
      </div>
      <div className={styles.weekdays}>
        {toWeekdays(days).map(({ date, name }) => (
          <Typography className={styles.weekday} key={date} tone="secondary" variant="bodySm">
            {name}
          </Typography>
        ))}
      </div>
      <div className={styles.days}>
        {days.map(({ actualSeconds, date, plannedSeconds }) => (
          <span
            className={cellVariants({
              isPlanned: date > today && plannedSeconds > 0,
              isToday: date === today,
              level: toLevel(actualSeconds),
            })}
            key={date}
          />
        ))}
      </div>
    </div>
    <div aria-hidden="true" className={styles.legend}>
      <Typography tone="secondary" variant="bodySm">
        {historyText.least}
      </Typography>
      {levels.map((level) => (
        <span className={cellVariants({ level })} key={level} />
      ))}
      <Typography className={styles.most} tone="secondary" variant="bodySm">
        {historyText.most}
      </Typography>
      <span className={cellVariants({ isPlanned: true })} />
      <Typography tone="secondary" variant="bodySm">
        {historyText.planned}
      </Typography>
    </div>
  </Section>
)
