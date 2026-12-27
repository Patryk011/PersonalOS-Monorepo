import type { ReactNode } from 'react'

import type { LinkProps } from 'next/link'

export interface ITextLinkProps {
  children: ReactNode
  href: LinkProps['href']
  isDownload?: boolean
  isNewTab?: boolean
}
