import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { taskListText } from './TaskList.consts'
import type { ITaskListProps } from './TaskList.types'

import styles from './TaskList.module.scss'

export const TaskList = ({ tasks }: ITaskListProps) => (
  <Section id="unscheduled-tasks" title={taskListText.title}>
    {tasks.length === 0 && (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {taskListText.empty}
      </Typography>
    )}
    <ul>
      {tasks.map(({ estimatedSeconds, id, title }) => (
        <li className={styles.task} key={id}>
          <div className={styles.text}>
            <Typography as="p" variant="labelMd">
              {title}
            </Typography>
            {estimatedSeconds !== null && (
              <Typography as="p" tone="secondary" variant="bodySm">
                {formatDuration(estimatedSeconds)}
              </Typography>
            )}
          </div>
        </li>
      ))}
    </ul>
  </Section>
)
