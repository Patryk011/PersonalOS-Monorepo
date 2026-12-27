import { useMeditationHistory } from '@hooks/api/meditation/useMeditationHistory/useMeditationHistory'

import { Button } from '@atoms/Button/Button'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { Section } from '@molecules/Section/Section'

import { HistorySkeleton } from '../HistorySkeleton/HistorySkeleton'
import { historyListText } from './HistoryList.consts'
import type { IHistoryListProps } from './HistoryList.types'
import { toDayTitle, toEntryResult, toEntryTitle } from './HistoryList.utils'

import styles from './HistoryList.module.scss'

export const HistoryList = ({ from, today }: IHistoryListProps) => {
  const { days, hasFailed, retry } = useMeditationHistory(from, today)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!days) {
    return <HistorySkeleton />
  }

  const shownDays = days.filter(({ entries }) => entries.length > 0).toReversed()

  if (shownDays.length === 0) {
    return (
      <FirstStep description={historyListText.emptyDescription} title={historyListText.emptyTitle}>
        <Button href="/meditation/session" icon="play">
          {historyListText.start}
        </Button>
      </FirstStep>
    )
  }

  return (
    <div className={styles.days}>
      {shownDays.map(({ date, entries }) => (
        <Section id={`day-${date}`} key={date} title={toDayTitle(date, today)}>
          <ul className={styles.entries}>
            {entries.map((entry) => (
              <li className={styles.entry} key={entry.id}>
                <span className={styles.mark}>
                  <PlanMark kind={entry.kind} tone="meditation" />
                </span>
                <div>
                  <Typography as="p" hasTabularNumbers variant="labelMd">
                    {toEntryTitle(entry)}
                  </Typography>
                  {entry.note && (
                    <Typography as="p" className={styles.note} tone="secondary" variant="bodyMd">
                      {entry.note}
                    </Typography>
                  )}
                </div>
                <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                  {toEntryResult(entry)}
                </Typography>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </div>
  )
}
