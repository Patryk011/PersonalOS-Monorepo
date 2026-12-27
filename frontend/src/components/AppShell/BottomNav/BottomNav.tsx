'use client'

import { usePathname } from 'next/navigation'

import { useModules } from '@hooks/useModules/useModules'

import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { NavLink } from '@components/NavLink/NavLink'

import { quickAddId } from '../QuickAdd/QuickAdd.consts'
import { bottomNavItems } from './BottomNav.consts'
import { bottomNavMessages } from './BottomNav.messages'
import type { IBottomNavMessages } from './BottomNav.types'
import { bottomNavItemVariants } from './BottomNav.variants'

import styles from './BottomNav.module.scss'

export const BottomNav = ({ messages }: IBottomNavMessages) => {
  const { isEnabled } = useModules()
  const pathname = usePathname()

  const { mainNavigation } = { ...bottomNavMessages, ...messages }

  return (
    <nav aria-label={mainNavigation} className={styles.bottomNav}>
      {bottomNavItems
        .filter(({ module }) => isEnabled(module))
        .map(({ childPath, href, icon, isQuickAdd, label, module }) => {
          if (isQuickAdd) {
            return (
              <button className={styles.quickAdd} key={label} popoverTarget={quickAddId} type="button">
                <Icon name={icon} />
                <span className={styles.hiddenLabel}>{label}</span>
              </button>
            )
          }

          return (
            <NavLink
              className={bottomNavItemVariants({ isFocus: module === 'FOCUS' })}
              href={href}
              isCurrent={href === pathname || (childPath !== undefined && pathname.startsWith(childPath))}
              key={label}
            >
              <Icon name={icon} />
              <Typography variant="labelSm">{label}</Typography>
            </NavLink>
          )
        })}
    </nav>
  )
}
