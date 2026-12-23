import { navModules } from './AppShell.consts'

export const findActiveNav = (pathname: string) => {
  const activeModule = navModules.find(({ items }) => items.some(({ href }) => href === pathname))
  return { activeItem: activeModule?.items.find(({ href }) => href === pathname), activeModule }
}
