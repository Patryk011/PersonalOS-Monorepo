import type { ReactNode } from 'react'

export interface INavLinkProps {
  children: ReactNode
  className?: string
  href?: string
  isCurrent?: boolean
  title?: string
}
