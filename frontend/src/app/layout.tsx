import '@theme/theme.css'
import '@theme/global.scss'

import type { ReactNode } from 'react'

import { fontVariables } from '@theme/fonts'

import { rootMetadata, savedThemeScript } from './layout.consts'

export const metadata = rootMetadata

interface IRootLayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: IRootLayoutProps) {
  return (
    <html className={fontVariables} lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: savedThemeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
