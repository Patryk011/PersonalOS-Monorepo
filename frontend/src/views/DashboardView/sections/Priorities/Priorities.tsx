import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { prioritiesText } from './Priorities.consts'

import styles from './Priorities.module.scss'

export const Priorities = () => (
  <Section id="priorities" title={prioritiesText.title}>
    <div className={styles.row}>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {prioritiesText.empty}
      </Typography>
    </div>
  </Section>
)
