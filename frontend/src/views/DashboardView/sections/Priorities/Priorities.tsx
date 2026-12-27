import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { prioritiesText, priorityStatusText } from './Priorities.consts'
import type { IPrioritiesProps } from './Priorities.types'

import styles from './Priorities.module.scss'

export const Priorities = ({ onToggle, priorities }: IPrioritiesProps) => (
  <Section id="priorities" title={prioritiesText.title}>
    {priorities.length === 0 && (
      <div className={styles.row}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {prioritiesText.empty}
        </Typography>
      </div>
    )}
    <ul>
      {priorities.map((priority) => (
        <li className={styles.row} key={priority.id}>
          <Checkbox checked={priority.status === 'DONE'} id={priority.id} onChange={() => onToggle(priority)} />
          <Typography
            as="label"
            className={styles.title}
            htmlFor={priority.id}
            tone={priority.status === 'DONE' ? 'secondary' : undefined}
            variant="labelMd"
          >
            {priority.title}
          </Typography>
          <Typography tone="secondary" variant="bodySm">
            {priorityStatusText[priority.status]}
          </Typography>
        </li>
      ))}
    </ul>
  </Section>
)
