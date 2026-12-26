import { settingsPages } from '@components/SettingsLayout/SettingsLayout.consts'

import { homeHref, navModules, pagesOutsideModules, settingsPage } from './AppShell.consts'
import type { IPage } from './AppShell.types'

export const findActiveNav = (pathname: string) => {
  const activeModule = navModules.find(({ items }) => items.some(({ href }) => href === pathname))
  return { activeItem: activeModule?.items.find(({ href }) => href === pathname), activeModule }
}

export const findTabs = (pathname: string) => {
  const { activeModule } = findActiveNav(pathname)
  const tabs = activeModule?.items.filter(({ href }) => href && href !== homeHref) ?? []
  return pathname !== homeHref && tabs.length > 1 ? tabs : []
}

export const findPage = (pathname: string): IPage | undefined => {
  const { activeItem } = findActiveNav(pathname)
  if (activeItem) {
    return { mobileTitle: activeItem.mobileTitle, title: activeItem.label }
  }
  const openSettings = settingsPages.find(({ href }) => href === pathname)
  if (openSettings) {
    return { ...settingsPage, backHref: '/settings', mobileTitle: openSettings.label }
  }
  return pagesOutsideModules[pathname]
}
