import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import styles from './FirstStep.module.scss'

export const FirstStep = () => (
  <section aria-labelledby="first-step-title" className={styles.firstStep}>
    <Typography as="h2" id="first-step-title" variant="headingXl">
      Plan your first day
    </Typography>
    <Typography as="p" className={styles.text} tone="secondary" variant="bodyMd">
      Set when your day starts and ends, then add the one thing that matters most. You can change everything later.
    </Typography>
    <Button className={styles.action} disabled icon="plus">
      Plan today
    </Button>
  </section>
)
