import { formatDay } from '@utils/formatDay/formatDay'

import type { ICalendarDay } from '../../CalendarView.types'

export const toAgendaTitle = ({ day, isToday }: Pick<ICalendarDay, 'day' | 'isToday'>) =>
  isToday ? `${formatDay(day)}, today` : formatDay(day)
