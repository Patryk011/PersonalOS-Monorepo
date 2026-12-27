import type { IColumn } from './ColumnChart.types'

export const toBars = (columns: ReadonlyArray<IColumn>) => {
  const highest = Math.max(...columns.flatMap(({ actual, planned = 0 }) => [actual, planned]), 1)
  return columns.map(({ actual, id, label, planned = 0, value }) => {
    const total = Math.max(actual, planned)
    return {
      actualPercent: (actual / (total || 1)) * 100,
      heightPercent: (total / highest) * 100,
      id,
      label,
      value,
    }
  })
}
