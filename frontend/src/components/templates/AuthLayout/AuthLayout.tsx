import { Typography } from '@atoms/Typography/Typography'

import type { IAuthLayoutProps } from './AuthLayout.types'

import styles from './AuthLayout.module.scss'

export const AuthLayout = ({ appName, children }: IAuthLayoutProps) => (
  <div className={styles.auth}>
    <Typography as="p" variant="headingSm">
      {appName}
    </Typography>
    <main className={styles.content}>{children}</main>
  </div>
)
