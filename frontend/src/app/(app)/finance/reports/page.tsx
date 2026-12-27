import { Suspense } from 'react'

import { FinanceReportsView } from '@views/FinanceReportsView/FinanceReportsView'

import { financeReportsMetadata } from '../../../layout.consts'

export const metadata = financeReportsMetadata

export default function FinanceReportsPage() {
  return (
    <Suspense>
      <FinanceReportsView />
    </Suspense>
  )
}
