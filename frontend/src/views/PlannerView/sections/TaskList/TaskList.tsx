import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { taskListText } from './TaskList.consts'
import type { ITaskListProps } from './TaskList.types'

import styles from './TaskList.module.scss'

export const TaskList = ({ onAdd, onSchedule, tasks }: ITaskListProps) => (
  <Section
    aside={
      <Button icon="plus" onClick={onAdd} variant="ghost">
        {taskListText.add}
      </Button>
    }
    id="unscheduled-tasks"
    title={taskListText.title}
  >
    {tasks.length === 0 && (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {taskListText.empty}
      </Typography>
    )}
    <ul>
      {tasks.map((task) => (
        <li className={styles.task} key={task.id}>
          <div className={styles.text}>
            <Typography as="p" variant="labelMd">
              {task.title}
            </Typography>
            {task.estimatedSeconds !== null && (
              <Typography as="p" tone="secondary" variant="bodySm">
                {formatDuration(task.estimatedSeconds)}
              </Typography>
            )}
          </div>
          <Button
            aria-label={`${taskListText.schedule} ${task.title}`}
            isSmall
            onClick={() => onSchedule(task)}
            variant="secondary"
          >
            {taskListText.schedule}
          </Button>
        </li>
      ))}
    </ul>
    {tasks.length > 0 && (
      <Typography as="p" className={styles.hint} tone="secondary" variant="bodySm">
        {taskListText.hint}
      </Typography>
    )}
  </Section>
)
