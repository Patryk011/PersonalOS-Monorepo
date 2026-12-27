import { useEffect, useRef } from 'react'

import { NavLink } from '@atoms/NavLink/NavLink'
import { Typography } from '@atoms/Typography/Typography'

import type { ITabLinksProps } from './TabLinks.types'
import { centerTab } from './TabLinks.utils'

import styles from './TabLinks.module.scss'

export const TabLinks = ({ currentHref, label, links }: ITabLinksProps) => {
  const tabs = useRef<HTMLElement>(null)

  useEffect(() => centerTab(tabs.current, currentHref), [currentHref])

  return (
    <nav aria-label={label} className={styles.tabLinks} ref={tabs}>
      {links.map((link) => (
        <NavLink className={styles.tab} href={link.href} isCurrent={link.href === currentHref} key={link.label}>
          <Typography variant="labelMd">{link.label}</Typography>
        </NavLink>
      ))}
    </nav>
  )
}
