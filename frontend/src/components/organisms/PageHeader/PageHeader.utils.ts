import { settingsPages } from '@organisms/Sidebar/Sidebar.consts'
import { findActiveNav } from '@organisms/Sidebar/Sidebar.utils'

import { pagesOutsideModules, settingsPage } from './PageHeader.consts'
import type { IPage } from './PageHeader.types'

export const findPage = (pathname: string): IPage | undefined => {
  const { activeItem } = findActiveNav(pathname)
  if (activeItem) {
    const { label, mobileTitle, subpage } = activeItem
    return { mobileTitle: subpage?.href === pathname ? subpage.mobileTitle : mobileTitle, title: label }
  }
  const openSettings = settingsPages.find(({ href }) => href === pathname)
  if (openSettings) {
    return { ...settingsPage, backHref: '/settings', mobileTitle: openSettings.label }
  }
  return pagesOutsideModules[pathname]
}
