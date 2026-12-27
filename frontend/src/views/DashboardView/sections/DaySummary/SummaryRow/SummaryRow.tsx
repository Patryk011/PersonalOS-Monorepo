import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { ISummaryRowProps } from './SummaryRow.types'

import styles from './SummaryRow.module.scss'

export const SummaryRow = ({ aside, children, emptyText, icon, label, tone }: ISummaryRowProps) => (
  <li className={styles.row}>
    <Icon name={icon} tone={tone} />
    <Typography as="h3" variant="labelMd">
      {label}
    </Typography>
    {emptyText ? (
      <Typography tone="secondary" variant="bodySm">
        {emptyText}
      </Typography>
    ) : (
      aside && <div className={styles.aside}>{aside}</div>
    )}
    {children && <div className={styles.details}>{children}</div>}
  </li>
)
