import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import type { IAgendaRowProps } from './AgendaRow.types'

import styles from './AgendaRow.module.scss'

export const AgendaRow = ({ detail, kind, time, title, tone }: IAgendaRowProps) => (
  <li className={styles.agendaRow}>
    <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
      {time}
    </Typography>
    <PlanMark kind={kind} tone={tone} />
    <div>
      <Typography as="p" hasTabularNumbers variant="labelMd">
        {title}
      </Typography>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
        {detail}
      </Typography>
    </div>
  </li>
)
