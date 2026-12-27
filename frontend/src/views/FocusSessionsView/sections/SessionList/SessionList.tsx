import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'

import { resultByStatus } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.consts'
import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'

import { sessionListText } from './SessionList.consts'
import type { ISessionListProps } from './SessionList.types'

import styles from './SessionList.module.scss'

export const SessionList = ({ day, onEdit }: ISessionListProps) => {
  const { settings } = useSettings()

  const { actualSeconds, date, plannedSeconds, rows, title } = day

  return (
    <Section
      aside={
        <div className={styles.marks}>
          <PlanMark kind="actual" tone="focus">
            Actual {formatDuration(actualSeconds)}
          </PlanMark>
          <PlanMark kind="planned" tone="focus">
            Planned {formatDuration(plannedSeconds)}
          </PlanMark>
        </div>
      }
      id={`day-${date}`}
      title={title}
    >
      <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="bodySm">
        <span>{sessionListText.start}</span>
        <span>{sessionListText.task}</span>
        <span className={styles.end}>{sessionListText.planned}</span>
        <span className={styles.end}>{sessionListText.actual}</span>
        <span className={styles.end}>{sessionListText.result}</span>
      </Typography>
      <ul>
        {rows.map((row) => {
          const {
            actualSeconds: workedSeconds,
            endedAt,
            id,
            plannedSeconds: sessionSeconds,
            startedAt,
            status,
          } = row.session
          const start = toHour(Date.parse(startedAt), settings?.timezone)
          const taskTitle = row.title ?? sessionListText.noTask

          return (
            <li className={styles.row} key={id}>
              <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                {start}
              </Typography>
              <Typography tone={row.title ? undefined : 'secondary'} variant="bodyMd">
                {taskTitle}
              </Typography>
              <div className={styles.lengths}>
                <Typography className={styles.end} hasTabularNumbers tone="secondary" variant="bodyMd">
                  <span className={styles.label}>{sessionListText.planned} </span>
                  {formatDuration(sessionSeconds)}
                </Typography>
                <Typography className={styles.end} hasTabularNumbers tone="secondary" variant="bodyMd">
                  <span className={styles.label}>{sessionListText.actual} </span>
                  {formatDuration(workedSeconds)}
                </Typography>
              </div>
              <Typography className={styles.end} variant="bodyMd">
                {resultByStatus[status]}
              </Typography>
              {endedAt && (
                <button
                  aria-label={`${sessionListText.edit} ${start} ${taskTitle}`}
                  className={styles.trigger}
                  onClick={() => onEdit(row)}
                  type="button"
                />
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
