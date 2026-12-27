import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TReportView } from '@hooks/useReportView/useReportView'

export const toReportHref = (day: Date, view: TReportView) =>
  `/finance/reports?${view === 'year' ? 'view=year&' : ''}date=${toIsoDay(day)}`
