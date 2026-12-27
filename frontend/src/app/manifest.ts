import type { MetadataRoute } from 'next'

import { theme } from '@theme/theme'

import { appName, rootMetadata } from './layout.consts'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: theme.colors.background.light,
    description: rootMetadata.description ?? undefined,
    display: 'standalone',
    icons: [
      { sizes: '192x192', src: '/icons/icon-192.png', type: 'image/png' },
      { sizes: '512x512', src: '/icons/icon-512.png', type: 'image/png' },
      { purpose: 'maskable', sizes: '512x512', src: '/icons/icon-maskable-512.png', type: 'image/png' },
    ],
    id: '/',
    lang: 'en',
    name: appName,
    short_name: appName,
    start_url: '/dashboard',
    theme_color: theme.colors.background.light,
  }
}
