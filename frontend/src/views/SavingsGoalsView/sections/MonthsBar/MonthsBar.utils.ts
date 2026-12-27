import { findMonthStart } from '@utils/findMonthStart/findMonthStart'

import type { IForecast } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

import { mostLabelledMonths } from './MonthsBar.consts'

export const toMonths = ({ count, first }: IForecast, longest: number) =>
  longest > mostLabelledMonths
    ? []
    : Array.from({ length: count }, (_, index) =>
        findMonthStart(first, index).toLocaleDateString('en-GB', { month: 'short' }),
      )

export const toContributionsText = (count: number, amount: string) =>
  `${count} ${count === 1 ? 'contribution' : 'contributions'} of ${amount}`
