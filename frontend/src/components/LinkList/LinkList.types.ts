import type { TIconName, TModuleTone } from '@ui/Icon/Icon.types'

export interface ILinkListItem {
  href?: string
  icon: TIconName
  label: string
  tone?: TModuleTone
}

export interface ILinkListProps {
  currentHref?: string
  isMenuFromTablet?: boolean
  items: ReadonlyArray<ILinkListItem>
}
