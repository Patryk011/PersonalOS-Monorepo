import { toTime } from '@utils/toTime/toTime'

import { Typography } from '@atoms/Typography/Typography'

import type { IHourScaleProps } from './HourScale.types'

import styles from './HourScale.module.scss'

export const HourScale = ({ hours }: IHourScaleProps) => (
  <div aria-hidden="true">
    {hours.map((hour) => (
      <div className={styles.hour} key={hour}>
        <Typography className={styles.text} hasTabularNumbers tone="secondary" variant="labelSm">
          {toTime(hour * 60)}
        </Typography>
      </div>
    ))}
  </div>
)
