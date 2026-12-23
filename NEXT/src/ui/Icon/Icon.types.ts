import type { SVGAttributes } from 'react'

export type TIconName =
  | 'calendar-days'
  | 'chevron-down'
  | 'chevron-right'
  | 'dumbbell'
  | 'ellipsis'
  | 'flower-2'
  | 'layout-dashboard'
  | 'panel-left'
  | 'plus'
  | 'settings'
  | 'timer'
  | 'wallet'

export type TModuleTone = 'finance' | 'fitness' | 'focus' | 'meditation'

export interface IIconProps extends SVGAttributes<SVGSVGElement> {
  name: TIconName
  size?: 'md' | 'sm'
  tone?: TModuleTone
}
