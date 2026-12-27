import { Typography } from '@atoms/Typography/Typography'

import type { ILeadBarProps } from './LeadBar.types'

import styles from './LeadBar.module.scss'

export const LeadBar = ({ children, description, title }: ILeadBarProps) => (
  <div className={styles.leadBar}>
    <div>
      <Typography as="h2" hasTabularNumbers variant="headingLg">
        {title}
      </Typography>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
        {description}
      </Typography>
    </div>
    {children}
  </div>
)
