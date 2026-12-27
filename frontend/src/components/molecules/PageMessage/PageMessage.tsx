import { Typography } from '@atoms/Typography/Typography'

import type { IPageMessageProps } from './PageMessage.types'

import styles from './PageMessage.module.scss'

export const PageMessage = ({ action, description, title }: IPageMessageProps) => (
  <div className={styles.pageMessage}>
    <Typography as="h2" variant="headingXl">
      {title}
    </Typography>
    <Typography as="p" tone="secondary" variant="bodyMd">
      {description}
    </Typography>
    {action}
  </div>
)
