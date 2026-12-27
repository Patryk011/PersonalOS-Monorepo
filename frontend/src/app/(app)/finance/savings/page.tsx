import { Suspense } from 'react'

import { SavingsGoalsView } from '@views/SavingsGoalsView/SavingsGoalsView'

import { savingsGoalsMetadata } from '../../../layout.consts'

export const metadata = savingsGoalsMetadata

export default function SavingsGoalsPage() {
  return (
    <Suspense>
      <SavingsGoalsView />
    </Suspense>
  )
}
