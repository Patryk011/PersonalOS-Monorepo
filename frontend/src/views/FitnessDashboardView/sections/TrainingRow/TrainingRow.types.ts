import type { IPlanMarkProps } from '@atoms/PlanMark/PlanMark.types'

export interface ITrainingRowProps extends Partial<Pick<IPlanMarkProps, 'kind'>> {
  day: string
  detail?: string
  isToday?: boolean
  title: string
}
