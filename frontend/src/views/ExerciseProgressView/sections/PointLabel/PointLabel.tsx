import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { Typography } from '@atoms/Typography/Typography'

import { pointLabelText } from './PointLabel.consts'
import type { TPointLabelProps } from './PointLabel.types'

import styles from './PointLabel.module.scss'

export const PointLabel = ({ date, isPlanned, value }: TPointLabelProps) => (
  <>
    <Typography hasTabularNumbers variant="labelSm">
      {formatShortDay(new Date(`${date}T00:00`))}{' '}
    </Typography>
    <Typography hasTabularNumbers tone="secondary" variant="labelSm">
      {isPlanned && <span className={styles.planned}>{`${pointLabelText.planned} `}</span>}
      {value.toLocaleString('en-GB')}
    </Typography>
  </>
)
