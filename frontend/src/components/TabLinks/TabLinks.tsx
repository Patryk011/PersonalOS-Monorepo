import { Typography } from '@ui/Typography/Typography'

import { NavLink } from '../NavLink/NavLink'
import type { ITabLinksProps } from './TabLinks.types'

import styles from './TabLinks.module.scss'

export const TabLinks = ({ currentHref, label, links }: ITabLinksProps) => (
  <nav aria-label={label} className={styles.tabLinks}>
    {links.map((link) => (
      <NavLink className={styles.tab} href={link.href} isCurrent={link.href === currentHref} key={link.label}>
        <Typography variant="labelMd">{link.label}</Typography>
      </NavLink>
    ))}
  </nav>
)
