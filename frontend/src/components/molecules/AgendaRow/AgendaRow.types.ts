import type { IPlanMarkProps } from '@atoms/PlanMark/PlanMark.types'

export interface IAgendaRowProps extends Pick<IPlanMarkProps, 'kind' | 'tone'> {
  detail: string
  time: string
  title: string
}
