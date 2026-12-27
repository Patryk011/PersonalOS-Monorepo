import { navModules } from './Sidebar.consts'
import type { INavItem } from './Sidebar.types'

export const findActiveNav = (pathname: string) => {
  const isActive = ({ href, subpage }: INavItem) => href === pathname || subpage?.href === pathname
  const activeModule = navModules.find(({ items }) => items.some(isActive))
  return { activeItem: activeModule?.items.find(isActive), activeModule }
}
