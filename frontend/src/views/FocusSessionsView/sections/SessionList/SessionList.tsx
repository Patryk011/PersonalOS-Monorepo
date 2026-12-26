import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'

import { useSettings } from '@hooks/useSettings/useSettings'

import { PlanMark } from '@ui/PlanMark/PlanMark'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { resultByStatus, sessionListText } from './SessionList.consts'
import type { ISessionListProps } from './SessionList.types'

import styles from './SessionList.module.scss'

export const SessionList = ({ day: { actualSeconds, date, plannedSeconds, rows, title } }: ISessionListProps) => {
  const { settings } = useSettings()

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
        {rows.map(({ session, title: taskTitle }) => (
          <li className={styles.row} key={session.id}>
            <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
              {toHour(Date.parse(session.startedAt), settings?.timezone)}
            </Typography>
            <Typography tone={taskTitle ? undefined : 'secondary'} variant="bodyMd">
              {taskTitle ?? sessionListText.noTask}
            </Typography>
            <div className={styles.lengths}>
              <Typography className={styles.end} hasTabularNumbers tone="secondary" variant="bodyMd">
                <span className={styles.label}>{sessionListText.planned} </span>
                {formatDuration(session.plannedSeconds)}
              </Typography>
              <Typography className={styles.end} hasTabularNumbers tone="secondary" variant="bodyMd">
                <span className={styles.label}>{sessionListText.actual} </span>
                {formatDuration(session.actualSeconds)}
              </Typography>
            </div>
            <Typography className={styles.end} variant="bodyMd">
              {resultByStatus[session.status]}
            </Typography>
          </li>
        ))}
      </ul>
    </Section>
  )
}
