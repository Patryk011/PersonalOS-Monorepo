import { Typography } from '@atoms/Typography/Typography'

import { levels, trackerText } from './FocusTracker.consts'
import type { IFocusTrackerProps } from './FocusTracker.types'
import { toLevel, toMonths, toWeekdays } from './FocusTracker.utils'
import { cellVariants, trackerVariants } from './FocusTracker.variants'

import styles from './FocusTracker.module.scss'

export const FocusTracker = ({ days, isYear, outlinedDate, today }: IFocusTrackerProps) => (
  <div aria-hidden="true" className={styles.focusTracker}>
    <div className={trackerVariants({ isYear })}>
      <div className={styles.weekdays}>
        {toWeekdays(days).map(({ date, name }) => (
          <Typography className={styles.weekday} key={date} tone="secondary" variant="bodySm">
            {name}
          </Typography>
        ))}
      </div>
      <div className={styles.scroller} tabIndex={-1}>
        <div className={styles.weeks}>
          <div className={styles.months}>
            {toMonths(days).map(({ column, month }) => (
              <Typography key={column} style={{ gridColumn: column }} tone="secondary" variant="bodySm">
                {month}
              </Typography>
            ))}
          </div>
          <div className={styles.days}>
            {days.map(({ actualSeconds, date, plannedSeconds }) => (
              <span
                className={cellVariants({
                  isOutlined: date === outlinedDate,
                  isPlanned: date > today && plannedSeconds > 0,
                  level: toLevel(actualSeconds),
                })}
                key={date}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
    <div className={styles.legend}>
      <Typography tone="secondary" variant="bodySm">
        {trackerText.least}
      </Typography>
      {levels.map((level) => (
        <span className={cellVariants({ level })} key={level} />
      ))}
      <Typography className={styles.most} tone="secondary" variant="bodySm">
        {trackerText.most}
      </Typography>
      <span className={cellVariants({ isPlanned: true })} />
      <Typography tone="secondary" variant="bodySm">
        {trackerText.planned}
      </Typography>
    </div>
  </div>
)
