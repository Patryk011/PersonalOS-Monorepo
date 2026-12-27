import { formatDay } from '@utils/formatDay/formatDay'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TPayment } from '@hooks/api/calendar/useCalendar/useCalendar.types'

import type { ICalendarDay } from '../../CalendarView.types'
import { agendaText } from './Agenda.consts'

export const toAgendaTitle = ({ day, isToday }: Pick<ICalendarDay, 'day' | 'isToday'>) =>
  isToday ? `${formatDay(day)}, today` : formatDay(day)

export const toPaymentTexts = ({ plannedAmount, sourceType, status, title }: TPayment) => {
  if (status === 'CONFIRMED') {
    return { detail: agendaText.confirmed, title }
  }
  return {
    detail: sourceType === 'INCOME' ? agendaText.plannedIncome : agendaText.planned,
    title: `${title}, ${formatMoney(plannedAmount.amountMinor, plannedAmount.currency)}`,
  }
}
