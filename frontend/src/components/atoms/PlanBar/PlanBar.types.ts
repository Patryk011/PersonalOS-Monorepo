import type { TModuleTone } from '@atoms/Icon/Icon.types'

export interface IPlanBarProps {
  actualPercent: number
  direction?: 'horizontal' | 'upward' | 'vertical'
  isSkipped?: boolean
  limitPercent?: number
  size?: 'lg'
  tone?: TModuleTone
}
