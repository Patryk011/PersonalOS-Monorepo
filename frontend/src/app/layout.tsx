import '@theme/theme.css'
import '@theme/global.scss'

import type { ReactNode } from 'react'

import { fontVariables } from '@theme/fonts'

import { QueryProvider } from '@providers/QueryProvider/QueryProvider'

import { contentPolicy, rootMetadata, rootViewport, savedThemeScript } from './layout.consts'

export const metadata = rootMetadata

export const viewport = rootViewport

interface IRootLayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: IRootLayoutProps) {
  return (
    <html className={fontVariables} lang="en" suppressHydrationWarning>
      <head>
        <meta content={contentPolicy} httpEquiv="Content-Security-Policy" />
        <script dangerouslySetInnerHTML={{ __html: savedThemeScript }} />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
