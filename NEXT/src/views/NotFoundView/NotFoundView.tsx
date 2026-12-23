import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import styles from './NotFoundView.module.scss'

export const NotFoundView = () => (
  <div className={styles.notFound}>
    <Typography as="h2" variant="headingXl">
      This page does not exist
    </Typography>
    <Typography as="p" tone="secondary" variant="bodyMd">
      The link may be old, or the item was deleted.
    </Typography>
    <Button href="/dashboard">Go to Dashboard</Button>
  </div>
)
