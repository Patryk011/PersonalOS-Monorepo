import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import styles from './Priorities.module.scss'

export const Priorities = () => (
  <Section id="priorities" title="Top priorities">
    <div className={styles.row}>
      <Typography as="p" tone="secondary" variant="bodyMd">
        Up to three things for today will show here.
      </Typography>
    </div>
  </Section>
)
