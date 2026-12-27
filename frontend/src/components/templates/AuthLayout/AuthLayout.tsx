import { BrandMark } from '@atoms/BrandMark/BrandMark'
import { Typography } from '@atoms/Typography/Typography'

import type { IAuthLayoutProps } from './AuthLayout.types'

import styles from './AuthLayout.module.scss'

export const AuthLayout = ({ appName, children }: IAuthLayoutProps) => (
  <div className={styles.auth}>
    <main className={styles.content}>
      <div className={styles.brand}>
        <BrandMark />
        <Typography as="p" variant="headingSm">
          {appName}
        </Typography>
      </div>
      {children}
    </main>
  </div>
)
