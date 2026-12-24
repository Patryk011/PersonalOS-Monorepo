import { Typography } from '@ui/Typography/Typography'

import type { ISettingRowProps } from './SettingRow.types'

import styles from './SettingRow.module.scss'

export const SettingRow = ({ children, description, label }: ISettingRowProps) => (
  <li className={styles.settingRow}>
    <div>
      <Typography as="p" variant="labelMd">
        {label}
      </Typography>
      <Typography aria-live="polite" as="p" tone="secondary" variant="bodySm">
        {description}
      </Typography>
    </div>
    {children}
  </li>
)
