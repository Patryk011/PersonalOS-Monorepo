import type { ReactNode } from 'react'

import { Typography } from '@atoms/Typography/Typography'

import { appName } from '../layout.consts'

import styles from './layout.module.scss'

interface IAuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({ children }: IAuthLayoutProps) {
  return (
    <div className={styles.auth}>
      <Typography as="p" variant="headingSm">
        {appName}
      </Typography>
      <main className={styles.content}>{children}</main>
    </div>
  )
}
