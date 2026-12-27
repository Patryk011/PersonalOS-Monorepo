import { Typography } from '@atoms/Typography/Typography'

import type { IFactListProps } from './FactList.types'

import styles from './FactList.module.scss'

export const FactList = ({ facts }: IFactListProps) => (
  <dl>
    {facts.map(({ label, note, value }) => (
      <div className={styles.row} key={label}>
        <Typography as="dt" tone="secondary" variant="bodyMd">
          {label}
        </Typography>
        <dd className={styles.value}>
          <Typography as="div" hasTabularNumbers variant="labelMd">
            {value}
          </Typography>
          {note && (
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
              {note}
            </Typography>
          )}
        </dd>
      </div>
    ))}
  </dl>
)
