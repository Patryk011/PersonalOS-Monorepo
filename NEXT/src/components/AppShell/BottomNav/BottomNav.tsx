'use client'

import { usePathname } from 'next/navigation'

import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { NavLink } from '../NavLink/NavLink'
import { bottomNavItems } from './BottomNav.consts'

import styles from './BottomNav.module.scss'

export const BottomNav = () => {
  const pathname = usePathname()

  return (
    <nav aria-label="Main" className={styles.bottomNav}>
      {bottomNavItems.map(({ href, icon, isQuickAdd, label }) => {
        if (isQuickAdd) {
          return (
            <button className={styles.quickAdd} disabled key={label} type="button">
              <Icon name={icon} />
              <span className={styles.hiddenLabel}>{label}</span>
            </button>
          )
        }

        return (
          <NavLink className={styles.item} href={href} isCurrent={href === pathname} key={label}>
            <Icon name={icon} />
            <Typography variant="labelSm">{label}</Typography>
          </NavLink>
        )
      })}
    </nav>
  )
}
