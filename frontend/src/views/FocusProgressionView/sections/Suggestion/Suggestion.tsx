import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import type { ISuggestionProps } from './Suggestion.types'
import { toDismissText, toSuggestionText, toSuggestionTitle } from './Suggestion.utils'

import styles from './Suggestion.module.scss'

export const Suggestion = ({ onAccept, onDismiss, ...input }: ISuggestionProps) => (
  <section aria-labelledby="suggestion-title" className={styles.suggestion}>
    <Typography as="h2" id="suggestion-title" variant="headingLg">
      {toSuggestionTitle(input.suggestion)}
    </Typography>
    <Typography as="p" className={styles.text} tone="secondary" variant="bodyMd">
      {toSuggestionText(input)}
    </Typography>
    <div className={styles.actions}>
      <Button onClick={onAccept}>{`Accept ${formatDuration(input.suggestion.weeklyTotalSeconds)}`}</Button>
      <Button onClick={onDismiss} variant="secondary">
        {toDismissText(input)}
      </Button>
    </div>
  </section>
)
