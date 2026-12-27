import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'

import { taskListText } from './TaskList.consts'
import type { ITaskListProps } from './TaskList.types'
import { taskVariants } from './TaskList.variants'

import styles from './TaskList.module.scss'

export const TaskList = ({ draggedTask, onAdd, onDrag, onSchedule, tasks }: ITaskListProps) => (
  <Section
    aside={
      <Button icon="plus" isSmall onClick={onAdd} variant="secondary">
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
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- dragging is a shortcut for Schedule, which works from the keyboard
        <li
          className={taskVariants({ isLifted: task.id === draggedTask?.id })}
          draggable
          key={task.id}
          onDragEnd={() => onDrag()}
          onDragStart={(event) => {
            event.dataTransfer.setData('text/plain', task.title)
            onDrag(task)
          }}
        >
          <Icon className={styles.grip} name="grip-vertical" size="sm" />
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
