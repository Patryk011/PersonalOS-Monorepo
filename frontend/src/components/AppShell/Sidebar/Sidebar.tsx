'use client'

import { useState } from 'react'

import { usePathname } from 'next/navigation'

import { theme } from '@theme/theme'

import { joinClassNames } from '@utils/joinClassNames/joinClassNames'
import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import { Button } from '@ui/Button/Button'
import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { navModules } from '../AppShell.consts'
import { findActiveNav } from '../AppShell.utils'
import { NavLink } from '../NavLink/NavLink'
import { sidebarMessages } from './Sidebar.messages'
import type { ISidebarMessages } from './Sidebar.types'

import styles from './Sidebar.module.scss'

export const Sidebar = ({ messages }: ISidebarMessages) => {
  const { activeItem, activeModule } = findActiveNav(usePathname())

  // Null means the width decides: icons only on a tablet, full on a desktop.
  const [isCollapsed, setIsCollapsed] = useState<boolean | null>(null)

  const { appName, mainNavigation, settings, toggleSidebar } = { ...sidebarMessages, ...messages }

  const handleToggle = () => {
    const isCollapsedNow = isCollapsed ?? !window.matchMedia(`(min-width: ${theme.breakpoints.xl}px)`).matches
    setIsCollapsed(!isCollapsedNow)
  }

  return (
    <nav
      aria-label={mainNavigation}
      className={styles.sidebar}
      {...toDataAttributes({ collapsed: String(isCollapsed ?? 'auto') })}
    >
      <div className={styles.brand}>
        <Typography className={styles.brandName} variant="headingSm">
          {appName}
        </Typography>
        <Button icon="panel-left" isIconOnly onClick={handleToggle} variant="ghost">
          {toggleSidebar}
        </Button>
      </div>
      <ul className={styles.list}>
        {navModules.map((navModule) => {
          const { icon, items, label, tone } = navModule
          const isActive = navModule === activeModule

          return (
            <li key={label}>
              <NavLink
                className={joinClassNames(styles.item, isActive ? styles.activeModule : undefined)}
                href={items[0]?.href}
                title={label}
              >
                <Icon name={icon} tone={tone} />
                <Typography className={styles.label} variant="labelMd">
                  {label}
                </Typography>
                <Icon className={styles.chevron} name={isActive ? 'chevron-down' : 'chevron-right'} size="sm" />
              </NavLink>
              {isActive && (
                <ul className={joinClassNames(styles.list, styles.subList)}>
                  {items.map((item) => (
                    <li key={item.label}>
                      <NavLink
                        className={joinClassNames(styles.item, styles.subItem)}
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
      <NavLink className={joinClassNames(styles.item, styles.settings)} title={settings}>
        <Icon name="settings" />
        <Typography className={styles.label} variant="labelMd">
          {settings}
        </Typography>
      </NavLink>
    </nav>
  )
}
