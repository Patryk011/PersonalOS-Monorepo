import { Suspense } from 'react'

import { CalendarView } from '@views/CalendarView/CalendarView'

import { calendarMetadata } from '../../layout.consts'

export const metadata = calendarMetadata

export default function CalendarPage() {
  return (
    <Suspense>
      <CalendarView />
    </Suspense>
  )
}
