import Link from 'next/link'

import { Typography } from '@ui/Typography/Typography'

import type { ITextLinkProps } from './TextLink.types'

import styles from './TextLink.module.scss'

export const TextLink = ({ children, href, isDownload }: ITextLinkProps) => (
  <Link className={styles.textLink} download={isDownload} href={href} prefetch={isDownload ? false : undefined}>
    <Typography variant="labelMd">{children}</Typography>
  </Link>
)
