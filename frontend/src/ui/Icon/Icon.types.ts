import type { SVGAttributes } from 'react'

export type TIconName =
  | 'bell'
  | 'calendar-check'
  | 'calendar-days'
  | 'check'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'circle-alert'
  | 'copy-plus'
  | 'download'
  | 'dumbbell'
  | 'ellipsis'
  | 'eye'
  | 'flower-2'
  | 'layout-dashboard'
  | 'loader-circle'
  | 'log-out'
  | 'panel-left'
  | 'plus'
  | 'settings'
  | 'sliders-horizontal'
  | 'sun'
  | 'timer'
  | 'user'
  | 'wallet'
  | 'x'

export type TModuleTone = 'finance' | 'fitness' | 'focus' | 'meditation'

export interface IIconProps extends SVGAttributes<SVGSVGElement> {
  name: TIconName
  size?: 'md' | 'sm'
  tone?: TModuleTone
}
