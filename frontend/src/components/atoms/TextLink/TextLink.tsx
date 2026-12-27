import Link from 'next/link'

import { Typography } from '@atoms/Typography/Typography'

import type { ITextLinkProps } from './TextLink.types'

import styles from './TextLink.module.scss'

export const TextLink = ({ children, href, isDownload, isNewTab }: ITextLinkProps) => (
  <Link
    className={styles.textLink}
    download={isDownload}
    href={href}
    prefetch={isDownload ? false : undefined}
    rel={isNewTab ? 'noreferrer' : undefined}
    target={isNewTab ? '_blank' : undefined}
  >
    <Typography variant="labelMd">{children}</Typography>
  </Link>
)
