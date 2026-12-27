import type { IPage } from './PageHeader.types'

export const settingsPage: IPage = { title: 'Settings' }

export const pagesOutsideModules: Partial<Record<string, IPage>> = {
  '/more': { title: 'More' },
  '/settings': settingsPage,
}
