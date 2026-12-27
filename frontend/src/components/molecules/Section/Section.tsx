import { Typography } from '@atoms/Typography/Typography'

import type { ISectionProps } from './Section.types'

import styles from './Section.module.scss'

export const Section = ({ aside, children, id, title }: ISectionProps) => (
  <section aria-labelledby={`${id}-title`} className={styles.section}>
    <div className={styles.header}>
      <Typography as="h2" id={`${id}-title`} variant="headingSm">
        {title}
      </Typography>
      {aside}
    </div>
    {children}
  </section>
)
