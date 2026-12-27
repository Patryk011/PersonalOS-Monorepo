import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toneByType } from '@utils/toneByType/toneByType'

import type { TPayment } from '@hooks/api/calendar/useCalendar/useCalendar.types'
import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import type { ICalendarDay } from '../../CalendarView.types'
import { toPaymentKind } from '../../CalendarView.utils'
import { monthGridText, mostMarks } from './MonthGrid.consts'
import type { IDayMark } from './MonthGrid.types'

const isStarted = ({ status }: TPlanItem) => status === 'DONE' || status === 'RUNNING'

const toTotalMarks = (items: ReadonlyArray<TPlanItem>, type: 'FOCUS' | 'MEDITATION'): ReadonlyArray<IDayMark> => {
  const ofType = items.filter((item) => item.type === type)
  if (ofType.length === 0) {
    return []
  }
  const isActual = ofType.some(isStarted)
  const seconds = ofType.reduce(
    (sum, { actualSeconds, durationSeconds }) => sum + (isActual ? (actualSeconds ?? 0) : durationSeconds),
    0,
  )
  const duration = formatDuration(seconds)
  const kindText = isActual ? monthGridText.actual : monthGridText.planned
  return [
    {
      hiddenLabel: type === 'FOCUS' ? `${monthGridText.focus}, ${kindText}` : kindText,
      id: type,
      kind: isActual ? 'actual' : 'planned',
      text: type === 'FOCUS' ? duration : `${monthGridText.meditation} ${duration}`,
      tone: toneByType[type],
    },
  ]
}

const toItemMark = (item: TPlanItem): IDayMark => ({
  hiddenLabel: isStarted(item) ? monthGridText.actual : monthGridText.planned,
  id: item.id,
  kind: isStarted(item) ? 'actual' : 'planned',
  text: item.title,
  tone: toneByType[item.type],
})

const toPaymentMark = (payment: TPayment): IDayMark => {
  const kind = toPaymentKind(payment)
  return { hiddenLabel: monthGridText[kind], id: payment.id, kind, text: payment.title, tone: 'finance' }
}

export const toDayMarks = (day: Pick<ICalendarDay, 'items' | 'payments'>) => {
  const items = day.items.filter(({ status }) => status !== 'SKIPPED')
  const marks = [
    ...toTotalMarks(items, 'FOCUS'),
    ...items.filter(({ type }) => type === 'WORKOUT').map(toItemMark),
    ...day.payments.map(toPaymentMark),
    ...toTotalMarks(items, 'MEDITATION'),
    ...items.filter(({ type }) => type === 'TASK' || type === 'EVENT').map(toItemMark),
  ]
  const shownCount = marks.length > mostMarks ? mostMarks - 1 : marks.length
  return { marks: marks.slice(0, shownCount), moreCount: marks.length - shownCount }
}
