import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { notFoundText } from './NotFoundView.consts'

import styles from './NotFoundView.module.scss'

export const NotFoundView = () => (
  <div className={styles.notFound}>
    <Typography as="h2" variant="headingXl">
      {notFoundText.title}
    </Typography>
    <Typography as="p" tone="secondary" variant="bodyMd">
      {notFoundText.description}
    </Typography>
    <Button href="/dashboard">{notFoundText.action}</Button>
  </div>
)
