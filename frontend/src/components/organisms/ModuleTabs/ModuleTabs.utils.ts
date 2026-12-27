import { homeHref } from '@organisms/Sidebar/Sidebar.consts'
import { findActiveNav } from '@organisms/Sidebar/Sidebar.utils'

export const findTabs = (pathname: string) => {
  const { activeModule } = findActiveNav(pathname)
  const tabs = activeModule?.items.filter(({ href }) => href && href !== homeHref) ?? []
  return pathname !== homeHref && tabs.length > 1 ? tabs : []
}
