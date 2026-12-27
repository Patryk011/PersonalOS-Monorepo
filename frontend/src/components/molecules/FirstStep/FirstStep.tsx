import { Typography } from '@atoms/Typography/Typography'

import type { IFirstStepProps } from './FirstStep.types'

import styles from './FirstStep.module.scss'

export const FirstStep = ({ children, description, title }: IFirstStepProps) => (
  <section aria-labelledby="first-step-title" className={styles.firstStep}>
    <Typography as="h2" id="first-step-title" variant="headingXl">
      {title}
    </Typography>
    <Typography as="p" className={styles.text} tone="secondary" variant="bodyMd">
      {description}
    </Typography>
    <div className={styles.actions}>{children}</div>
  </section>
)
