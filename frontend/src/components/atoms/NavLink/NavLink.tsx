import Link from 'next/link'

import type { INavLinkProps } from './NavLink.types'

export const NavLink = ({ children, className, href, isCurrent, title }: INavLinkProps) => {
  if (!href) {
    return (
      <button className={className} disabled title={title} type="button">
        {children}
      </button>
    )
  }

  return (
    <Link aria-current={isCurrent ? 'page' : undefined} className={className} href={href} title={title}>
      {children}
    </Link>
  )
}
