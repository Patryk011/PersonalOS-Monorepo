import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { NavLink } from '@components/NavLink/NavLink'

import type { ILinkListProps } from './LinkList.types'
import { linkListVariants } from './LinkList.variants'

import styles from './LinkList.module.scss'

export const LinkList = ({ currentHref, isMenuFromTablet, items }: ILinkListProps) => (
  <ul className={linkListVariants({ isMenuFromTablet })}>
    {items.map(({ href, icon, label, tone }) => (
      <li className={styles.item} key={label}>
        <NavLink className={styles.link} href={href} isCurrent={href === currentHref}>
          <Icon name={icon} tone={tone} />
          <Typography variant="labelMd">{label}</Typography>
          <Icon className={styles.chevron} name="chevron-right" size="sm" />
        </NavLink>
      </li>
    ))}
  </ul>
)
