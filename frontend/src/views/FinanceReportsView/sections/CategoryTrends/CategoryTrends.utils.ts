import type { TTrends } from '@hooks/api/financeReports/useMonthReport/useMonthReport.types'

export const toTrendRows = ({ categories }: TTrends) =>
  categories
    .filter(({ monthlyTotals }) => monthlyTotals.some(({ amountMinor }) => amountMinor > 0))
    .toSorted(
      (first, second) =>
        (second.monthlyTotals.at(-1)?.amountMinor ?? 0) - (first.monthlyTotals.at(-1)?.amountMinor ?? 0),
    )

export const toMonthLabels = (months: ReadonlyArray<string>, isCurrent: boolean) =>
  months.map((month, index) => {
    const day = new Date(`${month}-01T00:00`)
    const long = day.toLocaleDateString('en-GB', { month: 'long' })
    return {
      long: isCurrent && index === months.length - 1 ? `${long} so far` : long,
      month,
      short: day.toLocaleDateString('en-GB', { month: 'short' }),
    }
  })
