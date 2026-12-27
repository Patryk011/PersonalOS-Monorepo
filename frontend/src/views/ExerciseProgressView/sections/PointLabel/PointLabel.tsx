import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { Typography } from '@ui/Typography/Typography'

import type { TPointLabelProps } from './PointLabel.types'

export const PointLabel = ({ date, value }: TPointLabelProps) => (
  <>
    <Typography hasTabularNumbers variant="labelSm">
      {formatShortDay(new Date(`${date}T00:00`))}{' '}
    </Typography>
    <Typography hasTabularNumbers tone="secondary" variant="labelSm">
      {value.toLocaleString('en-GB')}
    </Typography>
  </>
)
