import { formatDay } from '@utils/formatDay/formatDay'

import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'

import type { IHeaderDayProps } from './HeaderDay.types'

export const HeaderDay = ({ hasYear }: IHeaderDayProps) => {
  const { day } = useSelectedDay()

  return day && [formatDay(day), hasYear && day.getFullYear()].filter(Boolean).join(' ')
}
