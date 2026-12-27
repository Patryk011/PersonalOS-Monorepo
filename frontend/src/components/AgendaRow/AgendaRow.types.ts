import type { IPlanMarkProps } from '@ui/PlanMark/PlanMark.types'

export interface IAgendaRowProps extends Pick<IPlanMarkProps, 'kind' | 'tone'> {
  detail: string
  time: string
  title: string
}
