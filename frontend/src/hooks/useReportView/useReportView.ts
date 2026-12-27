import { useSearchParams } from 'next/navigation'

export type TReportView = 'month' | 'year'

export const useReportView = (): TReportView => (useSearchParams().get('view') === 'year' ? 'year' : 'month')
