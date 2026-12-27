import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import type { ISettingRowProps } from './SettingRow.types'

import styles from './SettingRow.module.scss'

export const SettingRow = ({ children, controlId, description, icon, label, tone }: ISettingRowProps) => (
  <li className={styles.settingRow}>
    {icon && <Icon className={styles.icon} name={icon} tone={tone} />}
    <div className={styles.text}>
      <Typography as={controlId ? 'label' : 'p'} htmlFor={controlId} variant="labelMd">
        {label}
      </Typography>
      <Typography aria-live="polite" as="p" tone="secondary" variant="bodySm">
        {description}
      </Typography>
    </div>
    {children}
  </li>
)
