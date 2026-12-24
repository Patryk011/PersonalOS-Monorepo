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
  | 'grip-vertical'
  | 'layout-dashboard'
  | 'loader-circle'
  | 'log-out'
  | 'panel-left'
  | 'pencil'
  | 'plus'
  | 'settings'
  | 'skip-forward'
  | 'sliders-horizontal'
  | 'sun'
  | 'timer'
  | 'trash-2'
  | 'undo-2'
  | 'upload'
  | 'user'
  | 'wallet'
  | 'x'

export type TModuleTone = 'finance' | 'fitness' | 'focus' | 'meditation'

export interface IIconProps extends SVGAttributes<SVGSVGElement> {
  name: TIconName
  size?: 'md' | 'sm'
  tone?: TModuleTone
}
