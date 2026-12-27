import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { IExerciseSummaryProps } from './ExerciseSummary.types'
import { toSummaryText } from './ExerciseSummary.utils'

import styles from './ExerciseSummary.module.scss'

export const ExerciseSummary = ({ name, onOpen, sets }: IExerciseSummaryProps) => (
  <div className={styles.exerciseSummary}>
    <div>
      <h2>
        <button aria-expanded="false" className={styles.trigger} onClick={onOpen} type="button">
          <Typography variant="labelMd">{name}</Typography>
        </button>
      </h2>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
        {toSummaryText(sets)}
      </Typography>
    </div>
    <Icon name="chevron-down" size="sm" />
  </div>
)
