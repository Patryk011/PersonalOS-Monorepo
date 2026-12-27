import { settingsPages } from '@components/SettingsLayout/SettingsLayout.consts'

import { homeHref, navModules, pagesOutsideModules, settingsPage } from './AppShell.consts'
import type { INavItem, IPage } from './AppShell.types'

export const findActiveNav = (pathname: string) => {
  const isActive = ({ href, subpage }: INavItem) => href === pathname || subpage?.href === pathname
  const activeModule = navModules.find(({ items }) => items.some(isActive))
  return { activeItem: activeModule?.items.find(isActive), activeModule }
}

export const findTabs = (pathname: string) => {
  const { activeModule } = findActiveNav(pathname)
  const tabs = activeModule?.items.filter(({ href }) => href && href !== homeHref) ?? []
  return pathname !== homeHref && tabs.length > 1 ? tabs : []
}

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
