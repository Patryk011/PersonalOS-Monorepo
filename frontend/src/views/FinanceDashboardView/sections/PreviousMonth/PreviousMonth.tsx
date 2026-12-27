import { FactList } from '@components/FactList/FactList'
import { Section } from '@components/Section/Section'

import type { IPreviousMonthProps } from './PreviousMonth.types'
import { toComparison } from './PreviousMonth.utils'

export const PreviousMonth = ({ summary, today }: IPreviousMonthProps) => {
  const { facts, title } = toComparison(summary, today)

  if (summary.previousMonthTotalExpenses.amountMinor === 0) {
    return null
  }

  return (
    <Section id="previous-month" title={title}>
      <FactList facts={facts} />
    </Section>
  )
}
