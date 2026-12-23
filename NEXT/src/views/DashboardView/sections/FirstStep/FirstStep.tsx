import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { firstStepText } from './FirstStep.consts'

import styles from './FirstStep.module.scss'

export const FirstStep = () => (
  <section aria-labelledby="first-step-title" className={styles.firstStep}>
    <Typography as="h2" id="first-step-title" variant="headingXl">
      {firstStepText.title}
    </Typography>
    <Typography as="p" className={styles.text} tone="secondary" variant="bodyMd">
      {firstStepText.description}
    </Typography>
    <Button className={styles.action} disabled icon="plus">
      {firstStepText.action}
    </Button>
  </section>
)
