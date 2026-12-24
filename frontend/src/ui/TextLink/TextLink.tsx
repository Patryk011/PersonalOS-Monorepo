import Link from 'next/link'

import { Typography } from '@ui/Typography/Typography'

import type { ITextLinkProps } from './TextLink.types'

import styles from './TextLink.module.scss'

export const TextLink = ({ children, href }: ITextLinkProps) => (
  <Link className={styles.textLink} href={href}>
    <Typography variant="labelMd">{children}</Typography>
  </Link>
)
