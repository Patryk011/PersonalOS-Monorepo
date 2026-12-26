import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TCalendarView } from '@hooks/useCalendarView/useCalendarView.types'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import { dayMilliseconds } from './CalendarView.consts'
import type { ICalendarDay, ICalendarPeriod } from './CalendarView.types'

export const findWeekStart = (day: Date, weekStartsOn: TSettings['weekStartsOn']) => {
  const firstWeekday = weekStartsOn === 'SUNDAY' ? 0 : 1
  return addDays(day, -((day.getDay() - firstWeekday + 7) % 7))
}

export const toCalendarDays = ({
  calendar,
  from,
  hiddenTypes,
  to,
  today,
}: ICalendarPeriod): ReadonlyArray<ICalendarDay> => {
  const count = Math.round((to.getTime() - from.getTime()) / dayMilliseconds) + 1
  return Array.from({ length: count }, (_, index) => {
    const day = addDays(from, index)
    const date = toIsoDay(day)
    const items = calendar?.days.find((loaded) => loaded.date === date)?.items ?? []
    return {
      date,
      day,
      isToday: day.getTime() === today?.getTime(),
      items: items.filter(({ type }) => !hiddenTypes.includes(type)),
    }
  })
}

export const toCalendarHref = (day: Date, view: TCalendarView = 'week') =>
  `/calendar?date=${toIsoDay(day)}${view === 'month' ? '&view=month' : ''}`
