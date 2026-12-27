'use client'

import { useState } from 'react'

import { cx } from 'class-variance-authority'
import { usePathname } from 'next/navigation'

import { theme } from '@theme/theme'

import { useModules } from '@hooks/useModules/useModules'

import { BrandMark } from '@atoms/BrandMark/BrandMark'
import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { NavLink } from '@atoms/NavLink/NavLink'
import { Typography } from '@atoms/Typography/Typography'

import { navModules } from './Sidebar.consts'
import { sidebarMessages } from './Sidebar.messages'
import type { ISidebarMessages } from './Sidebar.types'
import { findActiveNav } from './Sidebar.utils'
import { sidebarItemVariants, sidebarVariants } from './Sidebar.variants'

import styles from './Sidebar.module.scss'

export const Sidebar = ({ messages }: ISidebarMessages) => {
  const { isEnabled } = useModules()
  const pathname = usePathname()

  const [isCollapsed, setIsCollapsed] = useState<boolean | null>(null)

  const { activeItem, activeModule } = findActiveNav(pathname)
  const { appName, mainNavigation, settings, toggleSidebar } = { ...sidebarMessages, ...messages }

  const handleToggle = () => {
    const isCollapsedNow = isCollapsed ?? !window.matchMedia(`(min-width: ${theme.breakpoints.xl}px)`).matches
    setIsCollapsed(!isCollapsedNow)
  }

  return (
    <nav aria-label={mainNavigation} className={sidebarVariants({ isCollapsed: isCollapsed ?? 'auto' })}>
      <div className={styles.brand}>
        <div className={styles.brandName}>
          <BrandMark />
          <Typography variant="headingSm">{appName}</Typography>
        </div>
        <Button icon="panel-left" isIconOnly isSmall onClick={handleToggle} variant="secondary">
          {toggleSidebar}
        </Button>
      </div>
      <ul className={styles.list}>
        {navModules
          .filter(({ module }) => isEnabled(module))
          .map((navModule) => {
            const { icon, items, label, tone } = navModule
            const isActive = navModule === activeModule

            return (
              <li key={label}>
                <NavLink
                  className={sidebarItemVariants({ isActive })}
                  href={items.find(({ href }) => href)?.href}
                  title={label}
                >
                  <Icon name={icon} tone={tone} />
                  <Typography variant="labelMd">{label}</Typography>
                  <Icon className={styles.chevron} name={isActive ? 'chevron-down' : 'chevron-right'} size="sm" />
                </NavLink>
                {isActive && (
                  <ul className={cx(styles.list, styles.subList)}>
                    {items.map((item) => (
                      <li key={item.label}>
                        <NavLink
                          className={sidebarItemVariants({ kind: 'page', tone })}
                          href={item.href}
                          isCurrent={item === activeItem}
                        >
                          <Typography variant={item === activeItem ? 'labelMd' : 'bodyMd'}>{item.label}</Typography>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
      </ul>
      <NavLink
        className={sidebarItemVariants({ kind: 'settings' })}
        href="/settings/profile"
        isCurrent={pathname.startsWith('/settings')}
        title={settings}
      >
        <Icon name="settings" />
        <Typography variant="labelMd">{settings}</Typography>
      </NavLink>
    </nav>
  )
}
